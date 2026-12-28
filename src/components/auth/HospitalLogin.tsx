import React, { useState } from 'react';
import { ArrowRight, Building2, Eye, EyeOff } from 'lucide-react';
import { HospitalFacility, Language } from '../../shared/types';
import { I18N, translateZone } from '../../shared/i18n';
import { AppHeader } from '../AppHeader';

interface HospitalLoginProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  onBack: () => void;
  hospitals: HospitalFacility[];
  onAuthenticated: (hospitalId: string) => void;
}

export const HospitalLogin: React.FC<HospitalLoginProps> = ({
  language,
  onLanguageChange,
  onBack,
  hospitals,
  onAuthenticated,
}) => {
  const t = I18N[language];
  const [hospitalId, setHospitalId] = useState(hospitals[0]?.id || 'HOSP-RUBY');
  const [loginId, setLoginId] = useState(hospitals[0]?.loginId || 'ruby-desk-01');
  const [password, setPassword] = useState('janrakshak2026');
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAuthenticated(hospitalId);
  };

  return (
    <div className="flex flex-col flex-1 bg-surface overflow-y-auto transition-colors">
      <AppHeader
        title={t.hospitalLoginTitle}
        subtitle={t.brandSubtitle}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <div className="flex flex-col flex-1 px-6 pt-10 pb-6">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-banner border border-banner-border flex items-center justify-center mb-3.5">
            <Building2 className="w-6 h-6 text-active-text" />
          </div>
          <h2 className="text-[22px] font-extrabold text-primary">
            {t.hospitalLoginTitle}
          </h2>
          <p className="text-[12.5px] text-muted mt-1">
            {t.hospitalLoginSub}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[12px] font-bold text-secondary mb-1.5">
              {t.hospitalNameLabel}
            </label>
            <select
              value={hospitalId}
              onChange={(e) => {
                setHospitalId(e.target.value);
                const h = hospitals.find((x) => x.id === e.target.value);
                if (h) setLoginId(h.loginId);
              }}
              className="w-full px-3 py-3 border border-subtle rounded-xl text-[13px] font-medium bg-surface text-primary focus:border-active focus:outline-none"
            >
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({translateZone(language, h.zone)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-bold text-secondary mb-1.5">
              {t.loginIdLabel}
            </label>
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder={t.loginIdPlaceholder}
              className="w-full px-3 py-3 border border-subtle rounded-xl text-[13px] bg-surface text-primary focus:border-active focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-secondary mb-1.5">
              {t.passwordLabel}
            </label>
            <div className="relative flex items-center">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPlaceholder}
                className="w-full px-3 py-3 pr-10 border border-subtle rounded-xl text-[13px] bg-surface text-primary focus:border-active focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={t.passwordLabel}
                className="absolute right-2.5 text-muted hover:text-primary p-1"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] mt-2 bg-cta hover:bg-cta-hover text-white font-bold text-[14px] rounded-xl flex items-center justify-center gap-2 transition"
          >
            {t.logInBtn}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-auto pt-8 text-center text-[11px] text-muted">
          {t.needHelpSupport}{' '}
          <span className="font-semibold text-primary">hosp-support@janrakshak.org</span>
        </div>
      </div>
    </div>
  );
};
