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
    <div className="flex flex-col flex-1 bg-white overflow-hidden">
      <AppHeader
        title={t.hospitalTracker}
        subtitle={t.hospitalSub}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {/* Search Bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 px-3 py-2 border border-[#E2E8F0] rounded-xl bg-white focus-within:border-[#10B981]">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchHospitalsPlaceholder}
              className="w-full text-[13px] focus:outline-none"
            />
          </div>
          <button
            type="button"
            aria-label={t.searchHospitalsPlaceholder}
            className="w-10 h-10 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white flex items-center justify-center shrink-0"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Live Sync Banner */}
        <div className="p-2.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center gap-2 text-[11px] font-medium text-[#065F46]">
          <Building2 className="w-4 h-4 text-[#059669] shrink-0" />
          <span>
            {t.liveHospitalBanner} ({activeDispatch?.priority.level || 'P5'}{' '}
            {translatePriorityLabel(language, activeDispatch?.priority.label || 'Critical')})
          </span>
        </div>

        <h2 className="text-[12.5px] font-bold text-slate-900 pt-0.5">
          {t.recommendedHospitalsHeading}
        </h2>

        {/* Hospital Cards */}
        <div className="space-y-2.5 pb-2">
          {ranked.map(({ hospital: h, distanceKm, etaMin }, idx) => {
            const isSelected = h.id === selectedId;
            const isRecommended = idx === 0;
            const badge =
              h.icuBedsAvailable === 0
                ? { label: t.icuFullBadge, cls: 'bg-red-600 text-white' }
                : h.icuBedsAvailable <= 4
                ? { label: t.limitedBedsBadge, cls: 'bg-amber-500 text-white' }
                : { label: t.highAvailBadge, cls: 'bg-[#10B981] text-white' };

            const insColor =
              h.insuranceAccepted === 'Self-Pay'
                ? 'text-red-700'
                : h.insuranceAccepted === 'Cashless'
                ? 'text-[#059669]'
                : 'text-slate-700';

            return (
              <button
                key={h.id}
                type="button"
                onClick={() => setSelectedId(h.id)}
                className={`w-full text-left rounded-2xl p-3.5 transition ${
                  isSelected
                    ? 'border-2 border-[#10B981] bg-[#ECFDF5]/35 shadow-sm'
                    : 'border border-[#E2E8F0] bg-white hover:border-slate-300'
                }`}
              >
                {isRecommended && (
                  <div className="flex items-center gap-1 text-[10.5px] font-bold text-[#059669] mb-1">
                    <Star className="w-3 h-3 fill-[#10B981] text-[#10B981]" />
                    {t.recommended}
                  </div>
                )}

                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[14px] font-extrabold text-slate-900 leading-tight">
                    {h.name}
                  </h3>
                  <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap tabular-nums">
                    {distanceKm} {t.km} · {etaMin} {t.min}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 mt-2">
                  <span
                    className={`text-[12px] font-bold tabular-nums ${
                      h.icuBedsAvailable === 0
                        ? 'text-red-600'
                        : h.icuBedsAvailable <= 4
                        ? 'text-amber-600'
                        : 'text-[#059669]'
                    }`}
                  >
                    {t.icuBedsLabel}: {h.icuBedsAvailable} {t.available}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold tracking-wide whitespace-nowrap ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>

                <div className="text-[11.5px] text-slate-700 mt-1 tabular-nums">
                  {t.generalBedsLabel}: {h.generalBedsAvailable} {t.available}
                </div>

                <div className={`mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold ${insColor}`}>
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t.patientInsuranceLabel}: {translateInsurance(language, h.insuranceAccepted)}
                  </span>
                </div>

                {isSelected && (
                  <div className="mt-2 pt-2 border-t border-[#A7F3D0] flex items-center gap-1.5 text-[11px] font-bold text-[#059669]">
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
      <div className="sticky bottom-0 p-3.5 bg-white border-t border-[#E2E8F0] space-y-2">
        <p className="text-[10.5px] text-center text-slate-500">
          {t.autoReserveNote}
        </p>
        <button
          type="button"
          disabled={saving}
          onClick={handleConfirm}
          className="w-full min-h-[48px] bg-[#10B981] hover:bg-[#059669] text-white rounded-xl flex flex-col items-center justify-center transition"
        >
          <span className="text-[12.5px] font-extrabold tracking-wide">
            {saving ? t.reservingBed : t.confirmHospital}
          </span>
          <span className="text-[10px] text-emerald-50 font-medium">
            {chosen?.shortName} · {t.softLockActiveNote}
          </span>
        </button>
        <a
          href={`tel:${chosen?.phone || '108'}`}
          className="w-full py-2.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[12px] font-bold text-slate-800 flex items-center justify-center gap-1.5"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          {t.callEmergencyWard}
        </a>
      </div>
    </div>
  );
};
