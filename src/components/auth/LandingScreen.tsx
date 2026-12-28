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
      icon: <UserRound className="w-6 h-6 text-active-text" />,
    },
    {
      id: 'admin',
      label: t.roleAdmin,
      icon: <ShieldCheck className="w-6 h-6 text-active-text" />,
    },
    {
      id: 'hospital',
      label: t.roleHospital,
      icon: <Building2 className="w-6 h-6 text-active-text" />,
    },
    {
      id: 'operator',
      label: t.roleAmbulance,
      icon: <Ambulance className="w-6 h-6 text-active-text" />,
    },
  ];

  return (
    <div className="flex flex-col flex-1 bg-surface px-6 py-5 overflow-y-auto transition-colors">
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
        <h2 className="mt-3.5 text-[18px] font-extrabold tracking-tight text-primary">
          {t.appName}
        </h2>
        <p className="text-[12px] font-medium text-muted mt-0.5">
          {t.brandSubtitle}
        </p>
        <h1 className="mt-6 text-[22px] font-extrabold text-primary tracking-tight text-balance">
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
            className="w-full min-h-[60px] flex items-center justify-between px-4 py-3 rounded-2xl bg-surface border border-subtle shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:border-active hover:bg-banner active:scale-[0.99] transition text-left"
          >
            <span className="flex items-center gap-3.5 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-banner border border-banner-border flex items-center justify-center shrink-0">
                {r.icon}
              </span>
              <span className="text-[14.5px] font-bold text-primary truncate">
                {r.label}
              </span>
            </span>
            <ChevronRight className="w-5 h-5 text-active-text shrink-0" />
          </button>
        ))}
      </div>

      {/* Emergency 108 & Offline Fallback */}
      <div className="mt-auto pt-7 flex flex-col gap-2">
        <button
          type="button"
          onClick={onOpenOffline}
          className="w-full py-2.5 px-3 rounded-xl border border-subtle bg-surface-muted hover:bg-banner flex items-center justify-center gap-2 text-[12px] font-semibold text-secondary transition"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-500" />
          {t.offlineDirectoryBtn}
        </button>
        <a
          href="tel:108"
          className="w-full py-2.5 px-3 rounded-xl bg-critical border border-red-300/60 hover:opacity-90 flex items-center justify-center gap-2 text-[12px] font-bold text-critical-text transition"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          {t.emergency108}
        </a>
      </div>
    </div>
  );
};
