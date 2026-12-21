import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { Language } from '../shared/types';
import { I18N } from '../shared/i18n';
import { LanguageThemeControls } from './LanguageThemeControls';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  rightSlot?: React.ReactNode;
  compact?: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  onBack,
  language,
  onLanguageChange,
  rightSlot,
  compact = false,
}) => {
  const t = I18N[language];
  return (
    <header
      className={`sticky top-0 z-30 flex items-center justify-between gap-2 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-3 ${
        compact ? 'py-2' : 'py-2.5'
      }`}
    >
      <div className="flex items-center gap-1.5 min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label={t.back}
            className="min-h-[40px] min-w-[36px] -ml-1 flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 active:scale-95 transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-[14px] font-bold text-slate-900 leading-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[10px] font-medium text-slate-500 leading-tight truncate mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {rightSlot}
        <LanguageThemeControls
          language={language}
          onLanguageChange={onLanguageChange}
          compact={compact}
        />
      </div>
    </header>
  );
};
