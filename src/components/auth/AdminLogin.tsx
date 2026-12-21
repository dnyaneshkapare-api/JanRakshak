import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Language } from '../../shared/types';
import { I18N } from '../../shared/i18n';
import { AppHeader } from '../AppHeader';

interface AdminLoginProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  onBack: () => void;
  onAuthenticated: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  language,
  onLanguageChange,
  onBack,
  onAuthenticated,
}) => {
  const t = I18N[language];
  const [adminId, setAdminId] = useState('ADM-2041');
  const [password, setPassword] = useState('command-pune');
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAuthenticated();
  };

  return (
    <div className="flex flex-col flex-1 bg-white overflow-y-auto">
      <AppHeader
        title={t.adminSignInTitle}
        subtitle={t.brandSubtitle}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <div className="flex flex-col flex-1 px-6 pt-12 pb-6">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] flex items-center justify-center mb-3.5">
            <ShieldCheck className="w-6 h-6 text-[#10B981]" />
          </div>
          <h2 className="text-[22px] font-extrabold text-slate-900">
            {t.adminLoginHeading}
          </h2>
          <p className="text-[12.5px] text-slate-500 mt-1">
            {t.adminLoginSub}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
              {t.adminIdLabel}
            </label>
            <input
              type="text"
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
              placeholder={t.adminIdPlaceholder}
              className="w-full px-3 py-3 border border-[#E2E8F0] rounded-xl text-[13px] focus:border-[#10B981] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
              {t.passwordLabel}
            </label>
            <div className="relative flex items-center">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPlaceholder}
                className="w-full px-3 py-3 pr-10 border border-[#E2E8F0] rounded-xl text-[13px] focus:border-[#10B981] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={t.passwordLabel}
                className="absolute right-2.5 text-slate-400 hover:text-slate-700 p-1"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] mt-2 bg-[#10B981] hover:bg-[#059669] text-white font-bold text-[13.5px] rounded-xl flex items-center justify-center gap-2 transition"
          >
            {t.loginToCommand}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-auto pt-8 text-center text-[11.5px] text-slate-500">
          {t.technicalSupport}{' '}
          <a href="tel:+912025501100" className="font-semibold text-[#059669] underline tabular-nums">
            +91 20 2550 1100
          </a>
        </div>
      </div>
    </div>
  );
};
