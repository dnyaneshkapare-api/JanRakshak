import React from 'react';
import {
  Ambulance,
  Building2,
  ChevronRight,
  PhoneCall,
  ShieldCheck,
  UserRound,
  WifiOff,
} from 'lucide-react';
import { Language, UserRole } from '../../shared/types';
import { I18N } from '../../shared/i18n';
import { BrandMark } from '../BrandMark';
import { LanguageThemeControls } from '../LanguageThemeControls';

interface LandingScreenProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  onSelectRole: (role: UserRole) => void;
  onOpenOffline: () => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({
  language,
  onLanguageChange,
  onSelectRole,
  onOpenOffline,
}) => {
  const t = I18N[language];
  const roles: Array<{
    id: UserRole;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'citizen',
      label: t.roleCitizen,
      icon: <UserRound className="w-6 h-6 text-[#10B981]" />,
    },
    {
      id: 'admin',
      label: t.roleAdmin,
      icon: <ShieldCheck className="w-6 h-6 text-[#10B981]" />,
    },
    {
      id: 'hospital',
      label: t.roleHospital,
      icon: <Building2 className="w-6 h-6 text-[#10B981]" />,
    },
    {
      id: 'operator',
      label: t.roleAmbulance,
      icon: <Ambulance className="w-6 h-6 text-[#10B981]" />,
    },
  ];

  return (
    <div className="flex flex-col flex-1 bg-white px-6 py-5 overflow-y-auto">
      {/* Top Language & Theme Controls */}
      <div className="flex justify-end">
        <LanguageThemeControls
          language={language}
          onLanguageChange={onLanguageChange}
        />
      </div>

      {/* Brand Mark & Title */}
      <div className="flex flex-col items-center text-center mt-5 mb-8">
        <BrandMark size={72} showRadar />
        <h2 className="mt-3.5 text-[18px] font-extrabold tracking-tight text-slate-900">
          {t.appName}
        </h2>
        <p className="text-[12px] font-medium text-slate-500 mt-0.5">
          {t.brandSubtitle}
        </p>
        <h1 className="mt-6 text-[22px] font-extrabold text-slate-900 tracking-tight text-balance">
          {t.welcomeTitle}
        </h1>
      </div>

      {/* 4 Shadow-Bordered Role Cards */}
      <div className="flex flex-col gap-3">
        {roles.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onSelectRole(r.id)}
            className="w-full min-h-[60px] flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.05)] hover:border-[#10B981] hover:bg-[#ECFDF5]/40 active:scale-[0.99] transition text-left"
          >
            <span className="flex items-center gap-3.5 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-[#ECFDF5] flex items-center justify-center shrink-0">
                {r.icon}
              </span>
              <span className="text-[14.5px] font-bold text-slate-900 truncate">
                {r.label}
              </span>
            </span>
            <ChevronRight className="w-5 h-5 text-[#10B981] shrink-0" />
          </button>
        ))}
      </div>

      {/* Emergency 108 & Offline Fallback */}
      <div className="mt-auto pt-7 flex flex-col gap-2">
        <button
          type="button"
          onClick={onOpenOffline}
          className="w-full py-2.5 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 flex items-center justify-center gap-2 text-[12px] font-semibold text-slate-700 transition"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-600" />
          {t.offlineDirectoryBtn}
        </button>
        <a
          href="tel:108"
          className="w-full py-2.5 px-3 rounded-xl border border-red-200 bg-red-50/70 hover:bg-red-50 flex items-center justify-center gap-2 text-[12px] font-bold text-red-700 transition"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          {t.emergency108}
        </a>
      </div>
    </div>
  );
};
