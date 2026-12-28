import React, { useMemo, useState } from 'react';
import { PhoneCall, WifiOff } from 'lucide-react';
import { Language } from '../../shared/types';
import { I18N, translateOwnership, translateZone } from '../../shared/i18n';
import {
  loadOfflineDirectory,
  PUNE_OFFLINE_ZONES,
} from '../../shared/offlineDirectory';
import { AppHeader } from '../AppHeader';

interface OfflineDirectoryScreenProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  onBack: () => void;
}

export const OfflineDirectoryScreen: React.FC<OfflineDirectoryScreenProps> = ({
  language,
  onLanguageChange,
  onBack,
}) => {
  const t = I18N[language];
  const [zone, setZone] = useState<(typeof PUNE_OFFLINE_ZONES)[number]>('Hadapsar');

  const allContacts = useMemo(() => loadOfflineDirectory(), []);
  const contacts = useMemo(
    () => allContacts.filter((c) => c.zone === zone),
    [allContacts, zone]
  );

  return (
    <div className="flex flex-col flex-1 bg-page overflow-hidden transition-colors">
      <AppHeader
        title={t.offlineDirectory}
        subtitle={t.offlineSub}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      {/* Offline Mode Banner */}
      <div className="bg-amber-50 border-b border-amber-300/60 px-3.5 py-2 flex items-center gap-2 text-[11px] font-bold text-amber-900">
        <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
        <span>{t.offlineBanner}</span>
      </div>

      {/* Zone Filter Buttons */}
      <div className="bg-surface border-b border-subtle px-3 py-2.5 flex items-center gap-1.5 overflow-x-auto">
        {PUNE_OFFLINE_ZONES.map((z) => (
          <button
            key={z}
            type="button"
            onClick={() => setZone(z)}
            className={`px-3 py-1.5 rounded-lg text-[11.5px] font-bold whitespace-nowrap shrink-0 transition ${
              zone === z
                ? 'bg-active text-white'
                : 'bg-surface-muted border border-subtle text-secondary hover:bg-banner'
            }`}
          >
            {translateZone(language, z)}
          </button>
        ))}
      </div>

      {/* Contacts */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
        {contacts.map((c) => (
          <div
            key={c.id}
            className="bg-surface border border-subtle rounded-2xl p-3.5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-primary leading-snug">
                {c.name}
              </div>
              <div className="text-[11px] font-mono text-secondary mt-0.5 tabular-nums">
                {c.phone}
              </div>
              <div className="text-[10.5px] text-muted mt-1">
                {c.tier} · {translateOwnership(language, c.ownership)} · 24/7
              </div>
              <div className="text-[10px] text-active-text font-medium mt-0.5">
                {c.responseNote}
              </div>
            </div>
            <a
              href={`tel:${c.phone}`}
              className="px-3 py-2.5 rounded-xl bg-active hover:opacity-90 text-white text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              {t.callNow}
            </a>
          </div>
        ))}
      </div>

      {/* Sticky National Helpline CTA */}
      <div className="sticky bottom-0 p-3.5 bg-surface border-t border-subtle">
        <a
          href="tel:108"
          className="w-full min-h-[48px] bg-cta hover:bg-cta-hover text-white font-extrabold text-[13px] rounded-xl flex items-center justify-center gap-2 transition"
        >
          <PhoneCall className="w-4 h-4" />
          {t.callNationalHelpline}
        </a>
      </div>
    </div>
  );
};
