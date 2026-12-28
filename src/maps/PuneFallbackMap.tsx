import React from 'react';
import {
  AmbulanceUnit,
  HospitalFacility,
  LatLng,
  RoadClosure,
  RouteOption,
} from '../shared/types';
import { useThemeMode } from '../components/LanguageThemeControls';

interface PuneFallbackMapProps {
  ambulances: AmbulanceUnit[];
  hospitals: HospitalFacility[];
  pickupLocation?: LatLng;
  pickupLabel?: string;
  selectedHospitalId?: string;
  leg1Path?: LatLng[];
  leg2Path?: LatLng[];
  alternateRoutes?: RouteOption[];
  selectedRouteId?: string;
  roadClosures?: RoadClosure[];
  showHospitals?: boolean;
  showTraffic?: boolean;
  compact?: boolean;
  rerouted?: boolean;
  onSelectAmbulance?: (amb: AmbulanceUnit) => void;
  onSelectHospital?: (hosp: HospitalFacility) => void;
}

// Pune bounding box covering Wakad/Baner (NW), Viman Nagar (NE), Kothrud (W), Hadapsar (E), Katraj (S)
const BOUNDS = {
  minLat: 18.445,
  maxLat: 18.612,
  minLng: 73.748,
  maxLng: 73.945,
};

function project(pt: LatLng, w = 1000, h = 680): { x: number; y: number } {
  const x = ((pt.lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * w;
  const y = ((BOUNDS.maxLat - pt.lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * h;
  return {
    x: Math.max(24, Math.min(w - 24, x)),
    y: Math.max(24, Math.min(h - 24, y)),
  };
}

function toPolylinePoints(path: LatLng[], w = 1000, h = 680): string {
  return path.map((p) => {
    const pt = project(p, w, h);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');
}

export const PuneFallbackMap: React.FC<PuneFallbackMapProps> = ({
  ambulances,
  hospitals,
  pickupLocation,
  pickupLabel = 'You are here',
  selectedHospitalId,
  leg1Path = [],
  leg2Path = [],
  alternateRoutes = [],
  selectedRouteId,
  roadClosures = [],
  showHospitals = true,
  showTraffic = false,
  compact = false,
  rerouted = false,
  onSelectAmbulance,
  onSelectHospital,
}) => {
  const [theme] = useThemeMode();
  const isDark = theme === 'dark';

  const palette = isDark
    ? {
        bgOuter: '#0B1120',
        canvas: '#0F172A',
        grid: '#1E293B',
        park: '#132A24',
        river: '#172554',
        roadFill: '#1E293B',
        roadEdge: '#334155',
        label: '#64748B',
        surface: '#1E293B',
        border: '#334155',
        text: '#F8FAFC',
        cta: '#EF4444',
        active: '#38BDF8',
        activeStroke: '#0284C7',
        pillBg: '#1E293B',
        pillText: '#F8FAFC',
      }
    : {
        bgOuter: '#EEF2F6',
        canvas: '#F4F7FA',
        grid: '#E2E8F0',
        park: '#DCFCE7',
        river: '#BAE6FD',
        roadFill: '#FFFFFF',
        roadEdge: '#CBD5E1',
        label: '#64748B',
        surface: '#FFFFFF',
        border: '#E2E8F0',
        text: '#0F172A',
        cta: '#DC2626',
        active: '#1D4ED8',
        activeStroke: '#1E40AF',
        pillBg: '#0F172A',
        pillText: '#FFFFFF',
      };

  const W = 1000;
  const H = 680;
  const pickupPt = pickupLocation ? project(pickupLocation, W, H) : project({ lat: 18.5245, lng: 73.8565 }, W, H);

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none transition-colors"
      style={{ minHeight: compact ? '56px' : '200px', backgroundColor: palette.bgOuter }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full block"
        role="img"
        aria-label="Interactive Pune EMS Road Map"
      >
        <defs>
          <pattern id="cityGrid" width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M 56 0 L 0 0 0 56" fill="none" stroke={palette.grid} strokeWidth="1.2" />
          </pattern>
        </defs>

        {/* Base urban canvas */}
        <rect width={W} height={H} fill={palette.canvas} />
        <rect width={W} height={H} fill="url(#cityGrid)" />

        {/* Urban green parks (Sarasbaug / Law College Hill / Empresses Garden) */}
        <ellipse cx="260" cy="300" rx="90" ry="52" fill={palette.park} opacity={isDark ? '0.6' : '0.7'} />
        <ellipse cx="525" cy="390" rx="68" ry="38" fill={palette.park} opacity={isDark ? '0.6' : '0.7'} />
        <ellipse cx="765" cy="215" rx="62" ry="36" fill={palette.park} opacity={isDark ? '0.55' : '0.65'} />

        {/* Mula-Mutha River */}
        <path
          d="M 0 185 C 190 215, 310 245, 430 165 S 690 120, 1000 185"
          fill="none"
          stroke={palette.river}
          strokeWidth="22"
          strokeLinecap="round"
        />

        {/* Arterial Pune Road Network */}
        <g stroke={palette.roadFill} strokeLinecap="round" strokeLinejoin="round">
          <path d="M 60 280 L 290 245 L 445 190 L 660 150 L 940 285" strokeWidth="14" fill="none" />
          <path d="M 435 120 L 420 340 L 415 620" strokeWidth="12" fill="none" />
          <path d="M 445 190 L 630 275 L 960 325" strokeWidth="12" fill="none" />
          <path d="M 105 385 Q 320 480, 620 460 T 940 370" strokeWidth="9" fill="none" />
          <path d="M 270 110 L 385 260 L 580 390" strokeWidth="8" fill="none" />
          <path d="M 520 70 L 560 320 L 720 490" strokeWidth="8" fill="none" />
        </g>

        {/* Subtle road outlines */}
        <g stroke={palette.roadEdge} strokeLinecap="round" fill="none" opacity="0.65">
          <path d="M 60 280 L 290 245 L 445 190 L 660 150 L 940 285" strokeWidth="1.5" />
          <path d="M 435 120 L 420 340 L 415 620" strokeWidth="1.5" />
          <path d="M 445 190 L 630 275 L 960 325" strokeWidth="1.5" />
        </g>

        {/* Optional Traffic Congestion Overlay */}
        {showTraffic && (
          <g fill="none" strokeLinecap="round" opacity="0.78">
            <path d="M 300 243 L 445 190" stroke="#F59E0B" strokeWidth="6" />
            <path d="M 445 190 L 560 168" stroke="#EF4444" strokeWidth="6" />
            <path d="M 424 270 L 418 420" stroke="#F59E0B" strokeWidth="5" />
            <path d="M 615 268 L 760 295" stroke="#22C55E" strokeWidth="5" />
          </g>
        )}

        {/* Pune locality typography (8 regions) */}
        {!compact && (
          <g fill={palette.label} fontSize="13" fontWeight="600" letterSpacing="0.03em">
            <text x="68" y="88">WAKAD</text>
            <text x="195" y="218">BANER</text>
            <text x="278" y="425">KOTHRUD</text>
            <text x="458" y="318">SHIVAJINAGAR</text>
            <text x="580" y="352">PUNE CITY</text>
            <text x="802" y="190">VIMAN NAGAR</text>
            <text x="845" y="422">HADAPSAR</text>
            <text x="530" y="618">KATRAJ</text>
          </g>
        )}

        {/* Alternate route corridors (for driver route optimization preview) */}
        {alternateRoutes.map((route) => {
          const isSelected = route.id === selectedRouteId;
          if (isSelected || route.path.length < 2) return null;
          const hasClosure = route.hazards.some((h) => h.type === 'closed_road');
          const hasTraffic = route.hazards.some((h) => h.type === 'high_traffic');
          const strokeColor = hasClosure ? '#EF4444' : hasTraffic ? '#F59E0B' : palette.label;
          return (
            <g key={route.id}>
              <polyline
                points={toPolylinePoints(route.path, W, H)}
                fill="none"
                stroke={strokeColor}
                strokeWidth="3.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
                opacity="0.72"
              />
              {route.hazards.map((hz, i) => {
                const idx = Math.min(
                  route.path.length - 1,
                  Math.max(0, Math.round(((i + 1) / (route.hazards.length + 1)) * (route.path.length - 1)))
                );
                const hp = project(route.path[idx], W, H);
                return (
                  <g key={`${route.id}-hz-${i}`} transform={`translate(${hp.x}, ${hp.y})`}>
                    <circle
                      r="8"
                      fill={hz.type === 'closed_road' ? '#EF4444' : '#F59E0B'}
                      stroke="#FFFFFF"
                      strokeWidth="1.8"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="9"
                      fontWeight="800"
                    >
                      !
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Leg 2: Patient -> Hospital Route (Bold Emergency Crimson) */}
        {leg2Path.length > 1 && (
          <>
            <polyline
              points={toPolylinePoints(leg2Path, W, H)}
              fill="none"
              stroke={palette.cta}
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.22"
            />
            <polyline
              points={toPolylinePoints(leg2Path, W, H)}
              fill="none"
              stroke={palette.cta}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {/* Leg 1: Ambulance -> Patient Route (Animated dashed Blue/Sky) */}
        {leg1Path.length > 1 && (
          <polyline
            points={toPolylinePoints(leg1Path, W, H)}
            fill="none"
            stroke={palette.active}
            strokeWidth="4.5"
            strokeDasharray="10 8"
            strokeLinecap="round"
          />
        )}

        {/* Road Closure Pins */}
        {roadClosures.map((rc) => {
          const p = project(rc.location, W, H);
          return (
            <g key={rc.id} transform={`translate(${p.x}, ${p.y})`}>
              <circle r="34" fill="#EF4444" fillOpacity="0.16" stroke="#EF4444" strokeDasharray="5 4" strokeWidth="2" />
              <rect x="-78" y="-36" width="156" height="24" rx="6" fill={palette.surface} stroke="#EF4444" strokeWidth="1.5" />
              <text x="0" y="-20" textAnchor="middle" fill={isDark ? '#FCA5A5' : '#B91C1C'} fontSize="11" fontWeight="700">
                ROAD CLOSED · REROUTED
              </text>
              <circle r="7" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
            </g>
          );
        })}

        {/* Hospitals */}
        {showHospitals &&
          hospitals.map((h) => {
            const p = project(h.location, W, H);
            const isSelected = h.id === selectedHospitalId;
            return (
              <g
                key={h.id}
                transform={`translate(${p.x}, ${p.y})`}
                onClick={() => onSelectHospital?.(h)}
                className={onSelectHospital ? 'cursor-pointer' : ''}
              >
                <circle
                  r={isSelected ? 18 : 13}
                  fill={isSelected ? palette.active : palette.surface}
                  stroke={isSelected ? palette.activeStroke : h.icuBedsAvailable === 0 ? '#EF4444' : palette.text}
                  strokeWidth={isSelected ? 3 : 2}
                />
                <text
                  x="0"
                  y="5"
                  textAnchor="middle"
                  fill={isSelected ? (isDark ? '#0B1120' : '#FFFFFF') : h.icuBedsAvailable === 0 ? '#EF4444' : palette.text}
                  fontSize="14"
                  fontWeight="800"
                >
                  H
                </text>
                {!compact && (
                  <g transform="translate(0, 22)">
                    <rect x="-56" y="0" width="112" height="20" rx="5" fill={palette.surface} stroke={palette.border} />
                    <text x="0" y="13.5" textAnchor="middle" fill={palette.text} fontSize="10" fontWeight="700">
                      {h.shortName} · {h.icuBedsAvailable} ICU
                    </text>
                  </g>
                )}
              </g>
            );
          })}

        {/* User / Patient Pickup Location Pin */}
        <g transform={`translate(${pickupPt.x}, ${pickupPt.y})`}>
          <circle r="24" fill={palette.cta} fillOpacity="0.18" />
          <circle r="10" fill={palette.cta} stroke="#FFFFFF" strokeWidth="3.5" />
          {!compact && (
            <g transform="translate(0, -40)">
              <rect x="-56" y="0" width="112" height="23" rx="6" fill={palette.pillBg} stroke={palette.border} strokeWidth={isDark ? 1 : 0} />
              <text x="0" y="15" textAnchor="middle" fill={palette.pillText} fontSize="10.5" fontWeight="600">
                {pickupLabel.slice(0, 18)}
              </text>
            </g>
          )}
        </g>

        {/* Moving Ambulance Markers */}
        {ambulances.map((amb) => {
          const p = project(amb.location, W, H);
          const isBusy = amb.status !== 'AVAILABLE';
          const badgeColor =
            amb.ownership === 'Private'
              ? isDark ? '#38BDF8' : '#1D4ED8'
              : isDark ? '#4ADE80' : '#15803D';
          return (
            <g
              key={amb.id}
              transform={`translate(${p.x}, ${p.y})`}
              onClick={() => onSelectAmbulance?.(amb)}
              className={onSelectAmbulance ? 'cursor-pointer' : ''}
            >
              <g transform={`rotate(${amb.heading || 0})`}>
                <rect
                  x="-14"
                  y="-10"
                  width="28"
                  height="20"
                  rx="5"
                  fill={palette.surface}
                  stroke={isBusy ? palette.cta : badgeColor}
                  strokeWidth="2.5"
                />
                <rect x="-2" y="-5" width="4" height="10" rx="1" fill={palette.cta} />
                <rect x="-5" y="-2" width="10" height="4" rx="1" fill={palette.cta} />
              </g>
              {!compact && (
                <g transform="translate(0, 15)">
                  <rect
                    x="-46"
                    y="0"
                    width="92"
                    height="24"
                    rx="6"
                    fill={palette.surface}
                    stroke={isBusy ? palette.cta : palette.border}
                    strokeWidth="1.2"
                  />
                  <text x="0" y="11" textAnchor="middle" fill={palette.text} fontSize="9.5" fontWeight="700">
                    {amb.unitNumber} · {amb.etaMinutes} min
                  </text>
                  <text x="0" y="20.5" textAnchor="middle" fill={badgeColor} fontSize="8" fontWeight="700">
                    {amb.ownership === 'Private' ? 'Private' : `${amb.ownership}/Free`}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {rerouted && !compact && (
        <div className="absolute top-3 left-3 bg-critical border border-red-300 text-critical-text px-2.5 py-1 rounded-lg shadow-xs text-[11px] font-semibold">
          Detour Active · Bypassing Closure
        </div>
      )}
    </div>
  );
};
