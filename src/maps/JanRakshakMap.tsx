import React, { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Layers, Navigation } from 'lucide-react';
import {
  AmbulanceUnit,
  HospitalFacility,
  Language,
  LatLng,
  RoadClosure,
} from '../shared/types';
import { I18N } from '../shared/i18n';
import { PuneFallbackMap } from './PuneFallbackMap';

const GOOGLE_MAPS_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';
const HAS_VALID_MAPS_KEY =
  Boolean(GOOGLE_MAPS_KEY) &&
  GOOGLE_MAPS_KEY !== 'MY_GOOGLE_MAPS_API_KEY' &&
  GOOGLE_MAPS_KEY.trim().length > 10;

interface JanRakshakMapProps {
  ambulances: AmbulanceUnit[];
  hospitals: HospitalFacility[];
  pickupLocation?: LatLng;
  pickupLabel?: string;
  selectedHospitalId?: string;
  leg1Path?: LatLng[];
  leg2Path?: LatLng[];
  roadClosures?: RoadClosure[];
  showHospitals?: boolean;
  compact?: boolean;
  rerouted?: boolean;
  defaultZoom?: number;
  quotaExceeded?: boolean;
  language?: Language;
  controlsPosition?: 'top-right' | 'below-search' | 'bottom-right';
  onSelectAmbulance?: (amb: AmbulanceUnit) => void;
  onSelectHospital?: (hosp: HospitalFacility) => void;
}

interface MapsPolylineLike {
  setMap(map: unknown): void;
  setOptions(options: Record<string, unknown>): void;
}

interface MapsTrafficLayerLike {
  setMap(map: unknown): void;
}

interface GoogleMapsRuntime {
  maps?: {
    TrafficLayer?: new () => MapsTrafficLayerLike;
    Polyline?: new (opts: Record<string, unknown>) => MapsPolylineLike;
  };
}

function getGoogleMaps(): GoogleMapsRuntime | undefined {
  return (window as unknown as { google?: GoogleMapsRuntime }).google;
}

const MapCameraController: React.FC<{ lat: number; lng: number }> = ({ lat, lng }) => {
  const map = useMap() as { panTo?: (pos: LatLng) => void } | null;
  const lastKeyRef = useRef<string>(`${lat.toFixed(5)},${lng.toFixed(5)}`);

  useEffect(() => {
    const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;
    if (!map || key === lastKeyRef.current) return;
    lastKeyRef.current = key;
    map.panTo?.({ lat, lng });
  }, [map, lat, lng]);

  return null;
};

const TrafficLayerController: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const map = useMap();
  const layerRef = useRef<MapsTrafficLayerLike | null>(null);

  useEffect(() => {
    const g = getGoogleMaps();
    if (!map || !g?.maps?.TrafficLayer) return;
    if (!layerRef.current) {
      layerRef.current = new g.maps.TrafficLayer();
    }
    layerRef.current.setMap(enabled ? map : null);
    return () => {
      layerRef.current?.setMap(null);
    };
  }, [map, enabled]);

  return null;
};

/**
 * Modern Routes API polyline renderer using useMapsLibrary('routes').Route.computeRoutes
 * with primitive serialization and useRef storage (no legacy DirectionsService).
 */
const ActiveRoutesOverlay: React.FC<{
  leg1Path: LatLng[];
  leg2Path: LatLng[];
}> = ({ leg1Path, leg2Path }) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes') as {
    Route?: {
      computeRoutes: (req: Record<string, unknown>) => Promise<{
        routes?: Array<{ createPolylines: () => MapsPolylineLike[] }>;
      }>;
    };
  } | null;
  const polylinesRef = useRef<MapsPolylineLike[]>([]);
  const fetchedKeyRef = useRef<string | null>(null);

  const l1Origin = leg1Path.length > 0 ? `${leg1Path[0].lat.toFixed(4)},${leg1Path[0].lng.toFixed(4)}` : '';
  const l1Dest = leg1Path.length > 1 ? `${leg1Path[leg1Path.length - 1].lat.toFixed(4)},${leg1Path[leg1Path.length - 1].lng.toFixed(4)}` : '';
  const l2Origin = leg2Path.length > 0 ? `${leg2Path[0].lat.toFixed(4)},${leg2Path[0].lng.toFixed(4)}` : '';
  const l2Dest = leg2Path.length > 1 ? `${leg2Path[leg2Path.length - 1].lat.toFixed(4)},${leg2Path[leg2Path.length - 1].lng.toFixed(4)}` : '';

  useEffect(() => {
    if (!map) return;

    const clearPolys = () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };

    const drawFallbackPolys = () => {
      clearPolys();
      const g = getGoogleMaps();
      const isDark = document.documentElement.classList.contains('dark');
      const leg1Color = isDark ? '#38BDF8' : '#1D4ED8';
      const leg2Color = isDark ? '#EF4444' : '#DC2626';
      if (leg1Path.length > 1 && g?.maps?.Polyline) {
        const p1 = new g.maps.Polyline({
          path: leg1Path,
          strokeColor: leg1Color,
          strokeOpacity: 0.92,
          strokeWeight: 5,
          icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 3 }, offset: '0', repeat: '14px' }],
        });
        p1.setMap(map);
        polylinesRef.current.push(p1);
      }
      if (leg2Path.length > 1 && g?.maps?.Polyline) {
        const p2 = new g.maps.Polyline({
          path: leg2Path,
          strokeColor: leg2Color,
          strokeOpacity: 0.95,
          strokeWeight: 5,
        });
        p2.setMap(map);
        polylinesRef.current.push(p2);
      }
    };

    const key = `${l1Origin}|${l1Dest}|${l2Origin}|${l2Dest}`;
    if (!l1Origin && !l2Origin) {
      clearPolys();
      fetchedKeyRef.current = null;
      return;
    }

    if (fetchedKeyRef.current === key) return;
    drawFallbackPolys();

    if (!routesLib || !routesLib.Route || !l2Origin || !l2Dest) {
      fetchedKeyRef.current = key;
      return;
    }

    let cancelled = false;
    fetchedKeyRef.current = key;

    const origin = leg2Path[0];
    const destination = leg2Path[leg2Path.length - 1];

    routesLib.Route.computeRoutes({
      origin,
      destination,
      travelMode: 'DRIVING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    })
      .then(({ routes }) => {
        if (cancelled || !routes || routes.length === 0) return;
        const isDark = document.documentElement.classList.contains('dark');
        const created = routes[0].createPolylines();
        created.forEach((poly: MapsPolylineLike) => {
          poly.setOptions({ strokeColor: isDark ? '#EF4444' : '#DC2626', strokeWeight: 5 });
          poly.setMap(map);
        });
        polylinesRef.current.push(...created);
      })
      .catch(() => {
        // Fallback polylines already rendered cleanly
      });

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, l1Origin, l1Dest, l2Origin, l2Dest, leg1Path, leg2Path]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
};

export const JanRakshakMap: React.FC<JanRakshakMapProps> = ({
  ambulances,
  hospitals,
  pickupLocation = { lat: 18.5245, lng: 73.8565 },
  pickupLabel = 'You are here',
  selectedHospitalId,
  leg1Path = [],
  leg2Path = [],
  roadClosures = [],
  showHospitals = true,
  compact = false,
  rerouted = false,
  defaultZoom = 12,
  quotaExceeded = false,
  language = 'EN',
  controlsPosition = 'top-right',
  onSelectAmbulance,
  onSelectHospital,
}) => {
  const t = I18N[language];
  const [showTraffic, setShowTraffic] = useState(false);
  const [runtimeMapError, setRuntimeMapError] = useState(false);
  const [useVectorFallback, setUseVectorFallback] = useState(!HAS_VALID_MAPS_KEY || quotaExceeded);

  useEffect(() => {
    if (quotaExceeded) {
      setUseVectorFallback(true);
    }
  }, [quotaExceeded]);

  useEffect(() => {
    const onMapError = () => {
      setRuntimeMapError(true);
      setUseVectorFallback(true);
    };
    window.addEventListener('gmp-map-error', onMapError);
    window.addEventListener('gmp-quota-exceeded', onMapError);
    return () => {
      window.removeEventListener('gmp-map-error', onMapError);
      window.removeEventListener('gmp-quota-exceeded', onMapError);
    };
  }, []);

  const showLiveGoogle = HAS_VALID_MAPS_KEY && !quotaExceeded && !runtimeMapError && !useVectorFallback;
  const minHeightPx = compact ? '56px' : '200px';
  const controlsClass =
    controlsPosition === 'below-search'
      ? 'top-[64px] right-3'
      : controlsPosition === 'bottom-right'
      ? 'bottom-3 right-3'
      : 'top-3 right-3';

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-page transition-colors"
      style={{ minHeight: minHeightPx }}
    >
      {showLiveGoogle ? (
        <APIProvider
          apiKey={GOOGLE_MAPS_KEY}
          language="en"
          region="IN"
          onError={() => {
            setRuntimeMapError(true);
            setUseVectorFallback(true);
          }}
        >
          <GoogleMap
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            defaultCenter={pickupLocation}
            defaultZoom={defaultZoom}
            gestureHandling="greedy"
            disableDefaultUI
            className="w-full h-full"
            style={{ width: '100%', height: '100%', minHeight: minHeightPx }}
          >
            <MapCameraController lat={pickupLocation.lat} lng={pickupLocation.lng} />
            <TrafficLayerController enabled={showTraffic} />
            <ActiveRoutesOverlay leg1Path={leg1Path} leg2Path={leg2Path} />

            {/* Patient Pickup Marker */}
            <AdvancedMarker position={pickupLocation} title={pickupLabel}>
              <div className="flex flex-col items-center">
                <div className="px-2 py-0.5 mb-1 rounded-md bg-slate-900 text-white text-[10px] font-semibold shadow-sm whitespace-nowrap">
                  {pickupLabel}
                </div>
                <div className="w-5 h-5 rounded-full bg-cta border-2 border-white shadow-md" />
              </div>
            </AdvancedMarker>

            {/* Ambulance Markers */}
            {ambulances.map((amb) => (
              <AdvancedMarker
                key={amb.id}
                position={amb.location}
                title={`${amb.unitNumber} · ${amb.ownership}`}
                onClick={() => onSelectAmbulance?.(amb)}
              >
                <div className="flex flex-col items-center cursor-pointer">
                  <div
                    className={`w-8 h-8 rounded-lg bg-surface border-2 shadow-md flex items-center justify-center ${
                      amb.status !== 'AVAILABLE' ? 'border-cta' : 'border-active'
                    }`}
                  >
                    <Navigation
                      className={`w-4 h-4 ${amb.status !== 'AVAILABLE' ? 'text-cta' : 'text-active-text'}`}
                      style={{ transform: `rotate(${amb.heading || 0}deg)` }}
                    />
                  </div>
                  {!compact && (
                    <div className="mt-0.5 px-1.5 py-0.5 rounded bg-surface border border-subtle text-[9px] font-bold text-primary shadow-xs whitespace-nowrap">
                      {amb.unitNumber} · {amb.etaMinutes}m
                    </div>
                  )}
                </div>
              </AdvancedMarker>
            ))}

            {/* Hospital Markers */}
            {showHospitals &&
              hospitals.map((h) => {
                const isSel = h.id === selectedHospitalId;
                return (
                  <AdvancedMarker
                    key={h.id}
                    position={h.location}
                    title={h.name}
                    onClick={() => onSelectHospital?.(h)}
                  >
                    <div
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center font-extrabold text-xs shadow-sm cursor-pointer ${
                        isSel
                          ? 'bg-active border-active text-white'
                          : h.icuBedsAvailable === 0
                          ? 'bg-surface border-red-500 text-red-500'
                          : 'bg-surface border-strong text-primary'
                      }`}
                    >
                      H
                    </div>
                  </AdvancedMarker>
                );
              })}

            {/* Road Closures */}
            {roadClosures.map((rc) => (
              <AdvancedMarker key={rc.id} position={rc.location} title={rc.label}>
                <div className="px-2 py-0.5 rounded bg-critical border border-red-500 text-critical-text text-[10px] font-bold shadow-sm whitespace-nowrap">
                  Road Closed · Rerouted
                </div>
              </AdvancedMarker>
            ))}
          </GoogleMap>
        </APIProvider>
      ) : (
        <PuneFallbackMap
          ambulances={ambulances}
          hospitals={hospitals}
          pickupLocation={pickupLocation}
          pickupLabel={pickupLabel}
          selectedHospitalId={selectedHospitalId}
          leg1Path={leg1Path}
          leg2Path={leg2Path}
          roadClosures={roadClosures}
          showHospitals={showHospitals}
          showTraffic={showTraffic}
          compact={compact}
          rerouted={rerouted}
          onSelectAmbulance={onSelectAmbulance}
          onSelectHospital={onSelectHospital}
        />
      )}

      {/* Map utility controls */}
      {!compact && (
        <div className={`absolute ${controlsClass} z-20 flex items-center gap-1.5`}>
          <button
            type="button"
            onClick={() => setShowTraffic((v) => !v)}
            className={`px-2 py-1.5 rounded-lg text-[10.5px] font-semibold border shadow-xs flex items-center gap-1 transition whitespace-nowrap ${
              showTraffic
                ? 'bg-active text-white border-active'
                : 'bg-surface/95 text-secondary border-subtle hover:bg-surface-muted'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {t.traffic}
          </button>
          {HAS_VALID_MAPS_KEY && !quotaExceeded && !runtimeMapError && (
            <button
              type="button"
              onClick={() => setUseVectorFallback((v) => !v)}
              className="px-2 py-1.5 rounded-lg text-[10.5px] font-semibold bg-surface/95 text-secondary border border-subtle hover:bg-surface-muted shadow-xs whitespace-nowrap"
            >
              {useVectorFallback ? t.liveMaps : t.puneGrid}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
