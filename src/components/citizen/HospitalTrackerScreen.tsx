import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  PhoneCall,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  ActiveDispatch,
  HospitalFacility,
  Language,
} from '../../shared/types';
import {
  I18N,
  translateInsurance,
  translatePriorityLabel,
} from '../../shared/i18n';
import { AppHeader } from '../AppHeader';

interface HospitalTrackerScreenProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  hospitals: HospitalFacility[];
  activeDispatch?: ActiveDispatch;
  onBack: () => void;
  onConfirmHospital: (hospitalId: string) => Promise<void>;
}

export const HospitalTrackerScreen: React.FC<HospitalTrackerScreenProps> = ({
  language,
  onLanguageChange,
  hospitals,
  activeDispatch,
  onBack,
  onConfirmHospital,
}) => {
  const t = I18N[language];
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    activeDispatch?.hospitalId || hospitals[0]?.id || ''
  );
  const [saving, setSaving] = useState(false);

  const ranked = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hospitals
      .map((h, i) => ({
        hospital: h,
        distanceKm: Number((1.8 + i * 1.1).toFixed(1)),
        etaMin: 5 + i * 3,
      }))
      .filter(
        ({ hospital }) =>
          !q ||
          hospital.name.toLowerCase().includes(q) ||
          hospital.zone.toLowerCase().includes(q) ||
          hospital.insuranceLabel.toLowerCase().includes(q)
      )
      .sort((a, b) => b.hospital.icuBedsAvailable - a.hospital.icuBedsAvailable);
  }, [hospitals, query]);

  const chosen = hospitals.find((h) => h.id === selectedId) || hospitals[0];

  const handleConfirm = async () => {
    if (!selectedId) return;
    setSaving(true);
    try {
      await onConfirmHospital(selectedId);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-surface overflow-hidden transition-colors">
      <AppHeader
        title={t.hospitalTracker}
        subtitle={t.hospitalSub}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-page">
        {/* Search Bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 px-3 py-2 border border-subtle rounded-xl bg-surface focus-within:border-active transition-colors">
            <Search className="w-4 h-4 text-muted shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchHospitalsPlaceholder}
              className="w-full text-[13px] bg-transparent text-primary placeholder:text-muted focus:outline-none"
            />
          </div>
          <button
            type="button"
            aria-label={t.searchHospitalsPlaceholder}
            className="w-10 h-10 rounded-xl bg-active hover:opacity-90 text-white flex items-center justify-center shrink-0"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Live Sync Banner */}
        <div className="p-2.5 rounded-xl bg-banner border border-banner-border flex items-center gap-2 text-[11px] font-medium text-banner-text">
          <Building2 className="w-4 h-4 text-active-text shrink-0" />
          <span>
            {t.liveHospitalBanner} ({activeDispatch?.priority.level || 'P5'}{' '}
            {translatePriorityLabel(language, activeDispatch?.priority.label || 'Critical')})
          </span>
        </div>

        <h2 className="text-[12.5px] font-bold text-primary pt-0.5">
          {t.recommendedHospitalsHeading}
        </h2>

        {/* Hospital Cards */}
        <div className="space-y-2.5 pb-2">
          {ranked.map(({ hospital: h, distanceKm, etaMin }, idx) => {
            const isSelected = h.id === selectedId;
            const isRecommended = idx === 0;
            const badge =
              h.icuBedsAvailable === 0
                ? { label: t.icuFullBadge, cls: 'bg-critical text-critical-text border border-red-300/60' }
                : h.icuBedsAvailable <= 4
                ? { label: t.limitedBedsBadge, cls: 'bg-amber-500 text-white' }
                : { label: t.highAvailBadge, cls: 'bg-active text-white' };

            const insColor =
              h.insuranceAccepted === 'Self-Pay'
                ? 'text-critical-text'
                : h.insuranceAccepted === 'Cashless'
                ? 'text-active-text'
                : 'text-secondary';

            return (
              <button
                key={h.id}
                type="button"
                onClick={() => setSelectedId(h.id)}
                className={`w-full text-left rounded-2xl p-3.5 transition ${
                  isSelected
                    ? 'border-2 border-active bg-banner/70 shadow-sm'
                    : 'border border-subtle bg-surface hover:border-strong'
                }`}
              >
                {isRecommended && (
                  <div className="flex items-center gap-1 text-[10.5px] font-bold text-active-text mb-1">
                    <Star className="w-3 h-3 fill-current" />
                    {t.recommended}
                  </div>
                )}

                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[14px] font-extrabold text-primary leading-tight">
                    {h.name}
                  </h3>
                  <span className="text-[11px] font-medium text-muted whitespace-nowrap tabular-nums">
                    {distanceKm} {t.km} · {etaMin} {t.min}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 mt-2">
                  <span
                    className={`text-[12px] font-bold tabular-nums ${
                      h.icuBedsAvailable === 0
                        ? 'text-cta'
                        : h.icuBedsAvailable <= 4
                        ? 'text-amber-500'
                        : 'text-active-text'
                    }`}
                  >
                    {t.icuBedsLabel}: {h.icuBedsAvailable} {t.available}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold tracking-wide whitespace-nowrap ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>

                <div className="text-[11.5px] text-secondary mt-1 tabular-nums">
                  {t.generalBedsLabel}: {h.generalBedsAvailable} {t.available}
                </div>

                <div className={`mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold ${insColor}`}>
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t.patientInsuranceLabel}: {translateInsurance(language, h.insuranceAccepted)}
                  </span>
                </div>

                {isSelected && (
                  <div className="mt-2 pt-2 border-t border-banner-border flex items-center gap-1.5 text-[11px] font-bold text-active-text">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.selectedBedReserved}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom CTAs */}
      <div className="sticky bottom-0 p-3.5 bg-surface border-t border-subtle space-y-2">
        <p className="text-[10.5px] text-center text-muted">
          {t.autoReserveNote}
        </p>
        <button
          type="button"
          disabled={saving}
          onClick={handleConfirm}
          className="w-full min-h-[48px] bg-cta hover:bg-cta-hover text-white rounded-xl flex flex-col items-center justify-center transition"
        >
          <span className="text-[12.5px] font-extrabold tracking-wide">
            {saving ? t.reservingBed : t.confirmHospital}
          </span>
          <span className="text-[10px] text-red-50 font-medium">
            {chosen?.shortName} · {t.softLockActiveNote}
          </span>
        </button>
        <a
          href={`tel:${chosen?.phone || '108'}`}
          className="w-full py-2.5 rounded-xl border border-subtle bg-surface-muted hover:bg-banner text-[12px] font-bold text-primary flex items-center justify-center gap-1.5 transition"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          {t.callEmergencyWard}
        </a>
      </div>
    </div>
  );
};
