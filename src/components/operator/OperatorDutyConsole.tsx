import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Construction,
  MapPin,
  Navigation,
  PhoneCall,
  Power,
  Route,
  ShieldCheck,
  TrafficCone,
} from 'lucide-react';
import {
  ActiveDispatch,
  AmbulanceUnit,
  HospitalFacility,
  Language,
  RouteHazardType,
} from '../../shared/types';
import {
  I18N,
  translateOwnership,
  translatePriorityLabel,
  translateStatus,
  translateVehicleType,
  translateZone,
} from '../../shared/i18n';
import { AppHeader } from '../AppHeader';
import { PuneFallbackMap } from '../../maps/PuneFallbackMap';

interface OperatorDutyConsoleProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  unit?: AmbulanceUnit;
  dispatch?: ActiveDispatch;
  hospital?: HospitalFacility;
  onBack: () => void;
  onAdvanceStatus: (dispatchId: string, status: ActiveDispatch['status']) => Promise<void>;
  onDecline: (dispatchId: string, ambulanceId: string) => Promise<void>;
  onToggleAvailability: (ambulanceId: string, available: boolean) => Promise<void>;
  onSelectRoute: (dispatchId: string, routeId: string) => Promise<void>;
}

export const OperatorDutyConsole: React.FC<OperatorDutyConsoleProps> = ({
  language,
  onLanguageChange,
  unit,
  dispatch,
  hospital,
  onBack,
  onAdvanceStatus,
  onDecline,
  onToggleAvailability,
  onSelectRoute,
}) => {
  const t = I18N[language];
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleStage = async (status: ActiveDispatch['status']) => {
    if (!dispatch) return;
    setBusy(true);
    try {
      await onAdvanceStatus(dispatch.id, status);
      setFeedback(`${t.stageUpdatedMsg} (${translateStatus(language, status)})`);
      setTimeout(() => setFeedback(''), 2500);
    } finally {
      setBusy(false);
    }
  };

  const handleDecline = async () => {
    if (!dispatch || !unit) return;
    setBusy(true);
    try {
      await onDecline(dispatch.id, unit.id);
      setFeedback(t.dutyDeclinedMsg);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleAvailability = async () => {
    if (!unit) return;
    const isCurrentlyAvailable = unit.status === 'AVAILABLE';
    const isBusyOnTrip = unit.status === 'EN_ROUTE' || unit.status === 'PICKED_UP';
    if (isBusyOnTrip) return;
    setBusy(true);
    try {
      await onToggleAvailability(unit.id, !isCurrentlyAvailable);
      setFeedback(!isCurrentlyAvailable ? t.availableForDispatch : t.notAvailableOffDuty);
      setTimeout(() => setFeedback(''), 2500);
    } finally {
      setBusy(false);
    }
  };

  const handleSelectRoute = async (routeId: string) => {
    if (!dispatch) return;
    setBusy(true);
    try {
      await onSelectRoute(dispatch.id, routeId);
      setFeedback(t.activeRouteBadge);
      setTimeout(() => setFeedback(''), 2200);
    } finally {
      setBusy(false);
    }
  };

  const hazardLabel = (type: RouteHazardType) => {
    if (type === 'construction') return t.hazardConstruction;
    if (type === 'high_traffic') return t.hazardHighTraffic;
    return t.hazardClosedRoad;
  };

  const hazardBadgeClass = (type: RouteHazardType) => {
    if (type === 'closed_road') return 'bg-critical text-critical-text border-red-300/70';
    if (type === 'high_traffic') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-orange-50 text-orange-800 border-orange-200';
  };

  const unitVehicleType = unit?.vehicleType || 'Small Van';
  const dispatchVehicleType = dispatch?.fare.vehicleType || unitVehicleType;
  const unitRate = unitVehicleType === 'Large Van' ? 18 : 12;
  const dispatchRate = dispatch?.fare.perKmRate ?? (dispatchVehicleType === 'Large Van' ? 18 : 12);
  const isAvailable = unit?.status === 'AVAILABLE';
  const isOffDuty = unit?.status === 'OFF_DUTY';
  const isBusyOnTrip = Boolean(unit && unit.status !== 'AVAILABLE' && unit.status !== 'OFF_DUTY');
  const routeOptions = dispatch?.routeOptions || [];

  return (
    <div className="flex flex-col flex-1 bg-page overflow-hidden">
      <AppHeader
        title={unit ? `${unit.id} · ${t.onDutyLabel}` : t.operatorConsoleTitle}
        subtitle={
          unit
            ? `${unit.vehiclePlate} · ${translateVehicleType(language, unitVehicleType)} · ${translateOwnership(language, unit.ownership)}`
            : t.emsDutyPortal
        }
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {/* Unit Status Summary & Auto-Dispatch Availability Toggle */}
        {unit && (
          <div className="bg-surface border border-subtle rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[14px] font-extrabold text-primary truncate">{unit.driverName}</div>
                <div className="text-[11px] font-mono text-muted truncate">
                  {translateVehicleType(language, unitVehicleType)} · {unit.uidaiReferenceToken || t.verified}
                </div>
                <div className="text-[11px] font-semibold text-active-text flex items-center gap-1 mt-0.5 truncate">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    ₹300 + ₹{unitRate}/{t.km} · {translateZone(language, unit.zone)}
                  </span>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase shrink-0 border ${
                  isAvailable
                    ? 'bg-banner text-banner-text border-banner-border'
                    : isOffDuty
                    ? 'bg-surface-muted text-muted border-subtle'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {translateStatus(language, unit.status)}
              </span>
            </div>

            <div className="pt-2.5 border-t border-subtle flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[12px] font-bold text-primary flex items-center gap-1.5">
                  <Power className={`w-3.5 h-3.5 shrink-0 ${isAvailable ? 'text-active-text' : 'text-muted'}`} />
                  <span className="truncate">{t.availabilityTitle}</span>
                </div>
                <p className="text-[10.5px] text-muted mt-0.5 leading-snug">
                  {isBusyOnTrip
                    ? t.availabilityBusyNote
                    : isOffDuty
                    ? t.availabilityOffNote
                    : t.availabilityAutoNote}
                </p>
              </div>
              <button
                type="button"
                disabled={busy || isBusyOnTrip}
                onClick={handleToggleAvailability}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold border transition shrink-0 ${
                  isAvailable
                    ? 'bg-banner text-banner-text border-active hover:opacity-90'
                    : isBusyOnTrip
                    ? 'bg-surface-muted text-muted border-subtle cursor-not-allowed'
                    : 'bg-surface hover:bg-banner text-secondary border-strong'
                }`}
              >
                {isAvailable ? t.availableForDispatch : t.notAvailableOffDuty}
              </button>
            </div>
          </div>
        )}

        {feedback && (
          <div className="p-2.5 rounded-xl bg-banner border border-banner-border text-[11.5px] font-semibold text-banner-text">
            {feedback}
          </div>
        )}

        {dispatch ? (
          <>
            <div className="bg-surface border-2 border-active rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-md bg-critical text-critical-text text-[10.5px] font-extrabold truncate">
                  {t.activeDispatchLabel} · {dispatch.priority.level}{' '}
                  {translatePriorityLabel(language, dispatch.priority.label)}
                </span>
                <span className="text-[11px] font-mono font-bold text-secondary shrink-0">
                  {dispatch.tripCode}
                </span>
              </div>

              <div className="relative h-44 w-full rounded-xl overflow-hidden border border-subtle">
                <div className="absolute inset-0">
                  <PuneFallbackMap
                    ambulances={unit ? [unit] : []}
                    hospitals={hospital ? [hospital] : []}
                    pickupLocation={dispatch.pickupLocation}
                    leg1Path={dispatch.leg1Path}
                    leg2Path={dispatch.leg2Path}
                    alternateRoutes={routeOptions}
                    selectedRouteId={dispatch.selectedRouteId}
                    compact
                  />
                </div>
              </div>

              <div className="space-y-1 text-[12px]">
                <div className="font-bold text-primary">
                  {dispatch.patientName} ({dispatch.patientCount} {t.patientsLabel})
                </div>
                <div className="text-secondary flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-active-text shrink-0" />
                  <span className="truncate">{dispatch.pickupAddress}</span>
                </div>
                <div className="text-secondary flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-critical-text shrink-0" />
                  <span className="truncate">
                    {t.dropLabel}: {hospital?.name || t.hospitalBedsBtn} ({dispatch.reservedBedCode})
                  </span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-banner border border-banner-border space-y-1 text-[11px]">
                <div className="font-bold text-banner-text">
                  {t.hospitalDriverPayoutTitle} ({translateVehicleType(language, dispatchVehicleType)})
                </div>
                <div className="flex justify-between text-banner-text opacity-90">
                  <span>{t.first10KmHospitalPays}</span>
                  <span className="font-mono font-semibold tabular-nums">
                    ₹{(dispatch.fare.hospitalBasePayout ?? 300).toFixed(0)}
                  </span>
                </div>
                <div className="flex justify-between text-banner-text opacity-90">
                  <span>
                    {t.after10KmCharge} ({dispatch.fare.extraDistanceKm.toFixed(1)} {t.km} @ ₹{dispatchRate}/{t.km})
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    ₹{(dispatch.fare.extraDistanceCharge ?? 0).toFixed(0)}
                  </span>
                </div>
                <div className="pt-1 border-t border-banner-border flex justify-between font-bold text-banner-text">
                  <span>
                    {t.estimatedTotalLabel} ({dispatch.fare.distanceKm} {t.km})
                  </span>
                  <span className="font-mono tabular-nums">
                    ₹{(dispatch.fare.totalDriverPayout ?? 300).toFixed(0)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href={`tel:${dispatch.patientPhone}`}
                  className="py-2 rounded-xl border border-subtle bg-surface-muted text-[11.5px] font-bold text-primary flex items-center justify-center gap-1.5 hover:bg-banner transition"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-active-text shrink-0" />
                  <span className="truncate">{t.callPatient}</span>
                </a>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDecline}
                  className="py-2 rounded-xl border border-red-300/70 bg-critical hover:opacity-90 text-[11.5px] font-bold text-critical-text flex items-center justify-center gap-1 transition"
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.declineForward}</span>
                </button>
              </div>
            </div>

            {/* Route Optimization to Hospital */}
            {routeOptions.length > 0 && (
              <div className="bg-surface border border-subtle rounded-2xl p-3.5 space-y-2.5">
                <div>
                  <div className="text-[12.5px] font-extrabold text-primary flex items-center gap-1.5">
                    <Route className="w-4 h-4 text-active-text shrink-0" />
                    {t.routeOptimizationTitle}
                  </div>
                  <p className="text-[10.5px] text-muted mt-0.5">{t.routeOptimizationSub}</p>
                </div>

                <div className="space-y-2">
                  {routeOptions.map((route) => {
                    const isActive = (dispatch.selectedRouteId || routeOptions[0]?.id) === route.id;
                    return (
                      <div
                        key={route.id}
                        className={`p-2.5 rounded-xl border space-y-1.5 transition ${
                          isActive
                            ? 'border-active bg-banner'
                            : 'border-subtle bg-surface-muted'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[12px] font-extrabold text-primary">
                                {route.label}
                              </span>
                              {route.isShortest && (
                                <span className="px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 text-sky-700 text-[9px] font-bold">
                                  {t.shortestRouteBadge}
                                </span>
                              )}
                              {route.isRecommended && (
                                <span className="px-1.5 py-0.5 rounded bg-banner border border-banner-border text-banner-text text-[9px] font-bold">
                                  {t.recommended}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-secondary tabular-nums mt-0.5">
                              {route.distanceKm.toFixed(1)} {t.km} · {route.etaMinutes} {t.min}
                            </div>
                          </div>

                          {isActive ? (
                            <span className="px-2 py-1 rounded-lg bg-surface border border-active text-active-text text-[10px] font-extrabold shrink-0">
                              {t.activeRouteBadge}
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleSelectRoute(route.id)}
                              className="px-2.5 py-1 rounded-lg border border-active bg-surface hover:bg-banner text-active-text text-[10.5px] font-bold shrink-0 transition"
                            >
                              {t.selectRouteBtn}
                            </button>
                          )}
                        </div>

                        {route.hazards.length === 0 ? (
                          <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-active-text">
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            {t.clearRouteLabel}
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {route.hazards.map((hz, i) => (
                              <span
                                key={`${route.id}-hz-${i}`}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[9.5px] font-bold ${hazardBadgeClass(
                                  hz.type
                                )}`}
                              >
                                {hz.type === 'construction' ? (
                                  <Construction className="w-3 h-3 shrink-0" />
                                ) : (
                                  <TrafficCone className="w-3 h-3 shrink-0" />
                                )}
                                {hazardLabel(hz.type)} · {hz.label}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stage Progression Controls */}
            <div className="bg-surface border border-subtle rounded-2xl p-3.5 space-y-2">
              <div className="text-[12px] font-bold text-primary">{t.tripStageTitle}</div>
              <button
                type="button"
                disabled={busy || dispatch.status !== 'EN_ROUTE'}
                onClick={() => handleStage('PICKED_UP')}
                className="w-full py-2.5 rounded-xl bg-cta hover:bg-cta-hover disabled:bg-surface-muted disabled:text-muted disabled:border disabled:border-subtle text-white font-bold text-[12.5px] transition"
              >
                {t.markPickedUp}
              </button>
              <button
                type="button"
                disabled={busy || dispatch.status === 'AT_HOSPITAL' || dispatch.status === 'COMPLETED'}
                onClick={() => handleStage('AT_HOSPITAL')}
                className="w-full py-2.5 rounded-xl border border-active bg-banner text-banner-text hover:opacity-90 disabled:bg-surface-muted disabled:border-subtle disabled:text-muted font-bold text-[12.5px] transition"
              >
                {t.arrivedAtHospital}
              </button>
            </div>
          </>
        ) : (
          <div className="bg-surface border border-subtle rounded-2xl p-6 text-center space-y-2">
            <CheckCircle2 className="w-9 h-9 text-active-text mx-auto" />
            <h3 className="text-[15px] font-extrabold text-primary">{t.standingByTitle}</h3>
            <p className="text-[12px] text-muted">{t.standingBySub}</p>
          </div>
        )}
      </div>
    </div>
  );
};
