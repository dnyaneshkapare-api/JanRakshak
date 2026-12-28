import React, { useMemo, useState } from 'react';
import {
  Ambulance,
  Building2,
  Check,
  Minus,
  PhoneCall,
  Plus,
  Receipt,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  AmbulanceCareTier,
  AmbulanceUnit,
  CitizenProfile,
  EmergencyCondition,
  HospitalFacility,
  Language,
  LatLng,
  OwnershipTier,
  RoadClosure,
} from '../../shared/types';
import {
  I18N,
  translateCondition,
  translateInsurance,
  translatePriorityLabel,
} from '../../shared/i18n';
import { JanRakshakMap } from '../../maps/JanRakshakMap';
import { PlaceSearchBar, PUNE_PLACES } from '../../maps/PlaceSearchBar';
import { ImageWithFallback } from '../ImageWithFallback';
import { LanguageThemeControls } from '../LanguageThemeControls';

interface CitizenHomeScreenProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  profile: CitizenProfile;
  ambulances: AmbulanceUnit[];
  hospitals: HospitalFacility[];
  roadClosures: RoadClosure[];
  quotaExceeded: boolean;
  onBook: (payload: {
    pickupAddress: string;
    pickupLocation: LatLng;
    condition: EmergencyCondition;
    patientCount: number;
    requestedTier: AmbulanceCareTier;
    preferredHospitalId?: string;
    preferredOwnership?: OwnershipTier;
  }) => Promise<void>;
  onOpenProfile: () => void;
  onOpenHospitals: () => void;
  onOpenOffline: () => void;
  onOpenPayments: () => void;
  pendingPaymentsCount?: number;
  onBackToRoles: () => void;
}

const CONDITIONS: EmergencyCondition[] = [
  'Road Accident / Trauma',
  'Cardiac / Chest Pain',
  'Pregnancy / Labor',
  'Breathing Difficulty',
  'Multi-Vehicle Road Crash',
];

function computeQuickPriority(condition: EmergencyCondition, count: number, tier: AmbulanceCareTier) {
  if (count >= 3 || condition === 'Multi-Vehicle Road Crash' || condition === 'Cardiac / Chest Pain') {
    return { level: 'P5', label: 'Critical', color: 'bg-critical text-critical-text border-red-300/60' };
  }
  if (tier === 'ICU' || condition === 'Breathing Difficulty') {
    return { level: 'P4', label: 'High', color: 'bg-amber-50 text-amber-800 border-amber-300/60' };
  }
  if (condition === 'Road Accident / Trauma' || condition === 'Pregnancy / Labor') {
    return { level: 'P3', label: 'Urgent', color: 'bg-amber-50 text-amber-800 border-amber-300/60' };
  }
  return { level: 'P2', label: 'Moderate', color: 'bg-banner text-banner-text border-banner-border' };
}

export const CitizenHomeScreen: React.FC<CitizenHomeScreenProps> = ({
  language,
  onLanguageChange,
  profile,
  ambulances,
  hospitals,
  roadClosures,
  quotaExceeded,
  onBook,
  onOpenProfile,
  onOpenHospitals,
  onOpenOffline,
  onOpenPayments,
  pendingPaymentsCount = 0,
  onBackToRoles,
}) => {
  const t = I18N[language];
  const [pickupAddress, setPickupAddress] = useState(PUNE_PLACES[0].label);
  const [pickupLocation, setPickupLocation] = useState<LatLng>(PUNE_PLACES[0].location);
  const [careTier, setCareTier] = useState<AmbulanceCareTier>('Standard');
  const [patientCount, setPatientCount] = useState(1);
  const [condition, setCondition] = useState<EmergencyCondition>('Road Accident / Trauma');
  const [selectedHospId, setSelectedHospId] = useState<string>(hospitals[0]?.id || 'HOSP-RUBY');
  const [multiConfirmMode, setMultiConfirmMode] = useState(false);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const availableUnits = useMemo(
    () => ambulances.filter((a) => a.status === 'AVAILABLE'),
    [ambulances]
  );

  const nearestEta = useMemo(() => {
    if (availableUnits.length === 0) return 4;
    return Math.min(...availableUnits.map((u) => u.etaMinutes));
  }, [availableUnits]);

  const requiredUnits = useMemo(() => {
    if (patientCount >= 3 || condition === 'Multi-Vehicle Road Crash') {
      return Math.max(2, Math.ceil(patientCount / 2));
    }
    return 1;
  }, [patientCount, condition]);

  const priority = computeQuickPriority(condition, patientCount, careTier);

  const handleLocateMe = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPickupLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setPickupAddress(t.youAreHere);
        },
        () => {
          setPickupLocation(PUNE_PLACES[0].location);
          setPickupAddress(PUNE_PLACES[0].label);
        }
      );
    }
  };

  const executeBooking = async () => {
    setBookingBusy(true);
    setBookingError('');
    try {
      await onBook({
        pickupAddress,
        pickupLocation,
        condition,
        patientCount,
        requestedTier: careTier,
        preferredHospitalId: selectedHospId,
      });
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : t.serverUnreachable);
    } finally {
      setBookingBusy(false);
    }
  };

  const handlePrimaryCta = () => {
    if (requiredUnits > 1 && !multiConfirmMode) {
      setMultiConfirmMode(true);
      return;
    }
    void executeBooking();
  };

  // Multi-Patient Auto-Dispatch Confirmation View
  if (multiConfirmMode) {
    const icuUnits = 1;
    const stdUnits = Math.max(0, requiredUnits - icuUnits);
    const chosenPreview = availableUnits.slice(0, requiredUnits);

    return (
      <div className="flex flex-col flex-1 bg-page overflow-y-auto transition-colors">
        <header className="sticky top-0 z-30 flex items-center justify-between bg-surface border-b border-subtle px-3 py-2.5">
          <button
            type="button"
            onClick={() => setMultiConfirmMode(false)}
            className="text-[12.5px] font-bold text-secondary px-2 py-1 rounded-lg hover:bg-surface-muted"
          >
            ← {t.back}
          </button>
          <div className="text-center">
            <h1 className="text-[14px] font-bold text-primary">{t.bookAmbulanceHeader}</h1>
            <p className="text-[10px] text-muted">{t.selectPatientsSub}</p>
          </div>
          <LanguageThemeControls
            language={language}
            onLanguageChange={onLanguageChange}
            compact
          />
        </header>

        <div className="p-4 space-y-3 flex-1">
          {/* Patient Details with Smart Auto-Dispatch Banner */}
          <div className="bg-surface border border-subtle rounded-2xl p-4 space-y-3">
            <h2 className="text-[13px] font-bold text-primary">{t.patientDetails}</h2>
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-secondary">{t.numPatients}</span>
              <div className="inline-flex items-center border border-subtle bg-surface-muted rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setPatientCount((c) => Math.max(1, c - 1))}
                  className="w-9 h-9 flex items-center justify-center hover:bg-banner text-primary"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-[14px] font-bold font-mono text-primary tabular-nums">
                  {patientCount}
                </span>
                <button
                  type="button"
                  onClick={() => setPatientCount((c) => Math.min(8, c + 1))}
                  className="w-9 h-9 flex items-center justify-center hover:bg-banner text-primary"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-banner border border-banner-border flex items-start gap-2">
              <Check className="w-4 h-4 text-active-text shrink-0 mt-0.5" />
              <div className="text-[12px]">
                <div className="font-bold text-banner-text">
                  {t.smartAutoDispatch}: {patientCount} {t.patientsLabel}
                </div>
                <div className="text-banner-text/90 mt-0.5">
                  {stdUnits} {t.standardAmbulance} + {icuUnits} {t.advancedIcu} · {t.allocatedSummary}
                </div>
                <div className="text-[10.5px] text-secondary mt-1">
                  {t.autoDispatchedNotice} ({nearestEta}–{nearestEta + 3} {t.min})
                </div>
              </div>
            </div>
          </div>

          {/* Emergency Type & Priority */}
          <div className="bg-surface border border-subtle rounded-2xl p-4">
            <h2 className="text-[13px] font-bold text-primary mb-2.5">{t.emergencyTypePriority}</h2>
            <div className="flex flex-wrap gap-2">
              {CONDITIONS.slice(0, 4).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCondition(c)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold border transition ${
                    condition === c
                      ? 'bg-banner border-active text-banner-text'
                      : 'bg-surface border-subtle text-secondary hover:border-strong'
                  }`}
                >
                  {translateCondition(language, c)}
                </button>
              ))}
            </div>
          </div>

          {/* Hospital Destination — Directly below Emergency Type & Priority */}
          <div className="bg-surface border border-subtle rounded-2xl p-4">
            <h2 className="text-[13px] font-bold text-primary mb-2">{t.hospitalDestination}</h2>
            <select
              value={selectedHospId}
              onChange={(e) => setSelectedHospId(e.target.value)}
              className="w-full px-3 py-2.5 border border-subtle rounded-xl text-[12.5px] font-semibold bg-surface text-primary focus:border-active focus:outline-none"
            >
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.icuBedsAvailable} {t.bedsWord} · {translateInsurance(language, h.insuranceAccepted)})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="sticky bottom-0 p-4 bg-surface border-t border-subtle space-y-2">
          {bookingError && <p className="text-[11.5px] text-cta font-semibold">{bookingError}</p>}
          <button
            type="button"
            disabled={bookingBusy}
            onClick={executeBooking}
            className="w-full min-h-[48px] bg-cta hover:bg-cta-hover text-white font-extrabold text-[13px] rounded-xl flex flex-col items-center justify-center transition"
          >
            <span>{bookingBusy ? t.dispatchingFleet : `${t.confirmBookUnits} (${requiredUnits})`}</span>
            <span className="text-[10px] font-medium opacity-90">
              {t.dispatchingUnitsPrefix}: {chosenPreview.map((u) => u.unitNumber).join(', ')}
            </span>
          </button>
          <a
            href="tel:108"
            className="w-full py-2 text-center text-[12px] font-semibold text-secondary hover:text-primary flex items-center justify-center gap-1.5"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            {t.callEmergencyAssistance}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 bg-surface overflow-hidden transition-colors">
      {/* Top Location & Language Header */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-surface border-b border-subtle z-30 shrink-0">
        <button
          type="button"
          onClick={onOpenProfile}
          className="flex items-center gap-2 min-w-0 text-left hover:opacity-85 transition"
        >
          <ImageWithFallback
            src={profile.avatar}
            alt={profile.fullName}
            fallbackText={profile.fullName}
            className="w-8 h-8 rounded-full object-cover border border-active shrink-0"
          />
          <div className="min-w-0">
            <div className="text-[9.5px] font-medium text-muted leading-none">
              {t.currentLocation}
            </div>
            <div className="text-[12px] font-bold text-primary truncate leading-tight mt-0.5">
              {pickupAddress.split(',')[0]}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenOffline}
            title={t.offlineDirectory}
            aria-label={t.offlineDirectory}
            className="w-8 h-8 rounded-lg bg-surface-muted border border-subtle text-secondary flex items-center justify-center hover:bg-banner"
          >
            <WifiOff className="w-3.5 h-3.5" />
          </button>
          <LanguageThemeControls
            language={language}
            onLanguageChange={onLanguageChange}
            compact
          />
        </div>
      </div>

      {/* Critical SOS emergency banner */}
      <div className="bg-critical border-b border-red-300/60 px-3 py-1.5 flex items-center justify-center gap-2 z-20 shrink-0">
        <span className="px-1.5 py-0.5 rounded-full bg-cta text-white text-[9px] font-extrabold">
          SOS
        </span>
        <span className="text-[10.5px] font-extrabold tracking-wide text-critical-text truncate">
          {t.emergencyBanner}
        </span>
      </div>

      {/* Live Map Section */}
      <div className="relative flex-1 min-h-[210px] basis-[240px] w-full overflow-hidden">
        <div className="absolute inset-0">
          <JanRakshakMap
            ambulances={availableUnits.length > 0 ? availableUnits : ambulances.slice(0, 4)}
            hospitals={hospitals}
            pickupLocation={pickupLocation}
            pickupLabel={t.youAreHere}
            selectedHospitalId={selectedHospId}
            roadClosures={roadClosures}
            quotaExceeded={quotaExceeded}
            controlsPosition="below-search"
            language={language}
            onSelectHospital={() => onOpenHospitals()}
          />
        </div>

        {/* Floating Places Search Bar */}
        <div className="absolute top-3 left-3 right-3 z-30">
          <PlaceSearchBar
            value={pickupAddress}
            placeholder={t.searchPlaceholder}
            onChange={setPickupAddress}
            onSelectPlace={(p) => {
              setPickupAddress(p.label);
              setPickupLocation(p.location);
            }}
            onLocateMe={handleLocateMe}
          />
        </div>
      </div>

      {/* Clean Auto-Dispatch Bottom Booking Sheet */}
      <div className="bg-surface border-t border-subtle rounded-t-3xl -mt-4 relative z-20 px-4 pt-2.5 pb-3.5 shadow-[0_-8px_24px_rgba(15,23,42,0.12)] max-h-[52dvh] md:max-h-none overflow-y-auto shrink-0 transition-colors">
        <div className="w-10 h-1 bg-strong/40 rounded-full mx-auto mb-2.5" />

        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-[15px] font-extrabold text-primary">
            {t.requestTransport}
          </h2>
          <span
            className={`px-2 py-0.5 rounded-md border text-[10.5px] font-bold font-mono tabular-nums ${priority.color}`}
          >
            {priority.level} · {translatePriorityLabel(language, priority.label)}
          </span>
        </div>

        {/* Patient Care Level: Standard vs Advanced ICU */}
        <div className="grid grid-cols-2 gap-2 mb-2.5">
          <button
            type="button"
            onClick={() => setCareTier('Standard')}
            className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition ${
              careTier === 'Standard'
                ? 'border-active bg-banner text-primary'
                : 'border-subtle bg-surface text-secondary hover:border-strong'
            }`}
          >
            <Ambulance className={`w-4 h-4 shrink-0 ${careTier === 'Standard' ? 'text-active-text' : 'text-muted'}`} />
            <div className="min-w-0">
              <div className="text-[11px] font-bold leading-tight truncate">{t.standardAmbulance}</div>
              <div className="text-[9.5px] text-muted truncate">{t.standardSub}</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setCareTier('ICU')}
            className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition ${
              careTier === 'ICU'
                ? 'border-active bg-banner text-primary'
                : 'border-subtle bg-surface text-secondary hover:border-strong'
            }`}
          >
            <Building2 className={`w-4 h-4 shrink-0 ${careTier === 'ICU' ? 'text-active-text' : 'text-muted'}`} />
            <div className="min-w-0">
              <div className="text-[11px] font-bold leading-tight truncate">{t.advancedIcu}</div>
              <div className="text-[9.5px] text-muted truncate">{t.icuSub}</div>
            </div>
          </button>
        </div>

        {/* Smart Auto-Dispatch Summary Banner */}
        <div className="mb-2.5 px-3 py-2 rounded-xl bg-banner border border-banner-border flex items-start gap-2">
          <Check className="w-3.5 h-3.5 text-active-text shrink-0 mt-0.5" />
          <div className="min-w-0 text-[10.5px] leading-snug text-banner-text">
            <span className="font-bold">{t.smartAutoDispatch}:</span>{' '}
            {requiredUnits > 1 ? `${requiredUnits} ${t.autoScalesUnits}` : t.autoDispatchedNotice}
          </div>
        </div>

        {/* Patient Counter */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-primary">{t.patientsLabel}</span>
            <div className="inline-flex items-center border border-subtle bg-surface-muted rounded-lg overflow-hidden">
              <button
                type="button"
                aria-label="Decrease patients"
                onClick={() => setPatientCount((c) => Math.max(1, c - 1))}
                className="w-7 h-7 flex items-center justify-center hover:bg-banner text-primary"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center text-[12.5px] font-bold font-mono text-primary tabular-nums">
                {patientCount}
              </span>
              <button
                type="button"
                aria-label="Increase patients"
                onClick={() => setPatientCount((c) => Math.min(8, c + 1))}
                className="w-7 h-7 flex items-center justify-center hover:bg-banner text-primary"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <span className="text-[10.5px] font-medium text-muted truncate">
            {requiredUnits > 1 ? `${requiredUnits} ${t.autoScalesUnits}` : t.autoScales}
          </span>
        </div>

        {/* Emergency Condition Quick-Chips */}
        <div className="mb-2.5">
          <div className="text-[10.5px] font-semibold text-muted mb-1.5">
            {t.selectCondition}
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {CONDITIONS.slice(0, 4).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCondition(c)}
                className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-semibold whitespace-nowrap shrink-0 transition ${
                  condition === c
                    ? 'border-active bg-banner text-banner-text'
                    : 'border-subtle bg-surface text-secondary hover:border-strong'
                }`}
              >
                {translateCondition(language, c)}
              </button>
            ))}
          </div>
        </div>

        {/* Hospital Destination — Cleanly directly below Emergency Type & Priority */}
        <div className="mb-3">
          <label className="block text-[10.5px] font-semibold text-muted mb-1">
            {t.hospitalDestination}
          </label>
          <select
            value={selectedHospId}
            onChange={(e) => setSelectedHospId(e.target.value)}
            className="w-full px-2.5 py-2 border border-subtle rounded-xl text-[11.5px] font-semibold bg-surface text-primary focus:border-active focus:outline-none"
          >
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.shortName} · {h.icuBedsAvailable} ICU · {translateInsurance(language, h.insuranceAccepted)}
              </option>
            ))}
          </select>
        </div>

        {bookingError && (
          <p className="text-[11px] font-semibold text-cta mb-2 text-center">{bookingError}</p>
        )}

        {/* Primary Emergency CTA */}
        <button
          type="button"
          disabled={bookingBusy}
          onClick={handlePrimaryCta}
          className="w-full min-h-[50px] bg-cta hover:bg-cta-hover disabled:opacity-70 text-white rounded-xl flex flex-col items-center justify-center shadow-sm active:scale-[0.99] transition"
        >
          <span className="flex items-center gap-1.5 text-[13px] font-extrabold tracking-wide">
            <Zap className="w-4 h-4 fill-white" />
            {bookingBusy
              ? t.dispatchingLabel
              : requiredUnits > 1
              ? `${t.reviewAndBookUnits} (${requiredUnits})`
              : t.bookEmergency}
          </span>
          <span className="text-[10px] font-medium text-red-50">
            {t.quickestRoute} · {t.nearestUnitEta} {nearestEta} {t.min}
          </span>
        </button>

        {/* Bottom quick actions */}
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          <a
            href="tel:108"
            className="py-1.5 px-1.5 rounded-lg border border-subtle bg-surface-muted hover:bg-critical text-[10px] font-bold text-cta flex items-center justify-center gap-1 truncate"
          >
            <PhoneCall className="w-3 h-3 shrink-0" />
            <span className="truncate">{t.call108}</span>
          </a>
          <button
            type="button"
            onClick={onOpenHospitals}
            className="py-1.5 px-1.5 rounded-lg border border-subtle bg-surface-muted hover:bg-banner text-[10px] font-bold text-primary truncate"
          >
            {t.hospitalBedsBtn}
          </button>
          <button
            type="button"
            onClick={onOpenPayments}
            className="py-1.5 px-1.5 rounded-lg border border-subtle bg-surface-muted hover:bg-banner text-[10px] font-bold text-primary flex items-center justify-center gap-1 relative truncate"
          >
            <Receipt className="w-3 h-3 shrink-0 text-active-text" />
            <span className="truncate">{t.paymentHistoryBtn}</span>
            {pendingPaymentsCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            )}
          </button>
          <button
            type="button"
            onClick={onBackToRoles}
            className="py-1.5 px-1.5 rounded-lg border border-subtle bg-surface-muted hover:bg-banner text-[10px] font-bold text-primary truncate"
          >
            {t.switchRole}
          </button>
        </div>
      </div>
    </div>
  );
};
