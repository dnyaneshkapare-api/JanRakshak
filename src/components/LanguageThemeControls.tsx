import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Moon, Sun } from 'lucide-react';
import { Language } from '../shared/types';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'janrakshak_theme';
const THEME_EVENT = 'jr-theme-change';

export function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function applyTheme(theme: ThemeMode): void {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
}

export function useThemeMode(): [ThemeMode, () => void] {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    typeof window !== 'undefined' ? getInitialTheme() : 'light'
  );

  useEffect(() => {
    const sync = (e: Event) => {
      const next = (e as CustomEvent<ThemeMode>).detail;
      if (next === 'light' || next === 'dark') {
        setTheme(next);
      } else {
        setTheme(getInitialTheme());
      }
    };
    window.addEventListener(THEME_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleTheme = () => {
    const next: ThemeMode = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    applyTheme(next);
  };

  return [theme, toggleTheme];
}

const LANGUAGE_OPTIONS: Array<{ code: Language; name: string }> = [
  { code: 'EN', name: 'English' },
  { code: 'HI', name: 'हिन्दी' },
  { code: 'MR', name: 'मराठी' },
];

interface LanguageThemeControlsProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  compact?: boolean;
}

export const LanguageThemeControls: React.FC<LanguageThemeControlsProps> = ({
  language,
  onLanguageChange,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const [theme, toggleTheme] = useThemeMode();
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const btnSize = compact ? 'h-7 px-2 text-[10.5px]' : 'h-8 px-2.5 text-[11px]';
  const iconBtnSize = compact ? 'w-7 h-7' : 'w-8 h-8';

  return (
    <div ref={wrapperRef} className="inline-flex items-center gap-1.5 relative shrink-0">
      {/* Compact Language Dropdown Button (shows active code only, e.g. EN) */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Language: ${language}. Click to switch`}
          className={`${btnSize} inline-flex items-center justify-center gap-1 rounded-lg border border-subtle bg-surface-muted hover:bg-banner text-primary font-bold transition whitespace-nowrap`}
        >
          <span>{language}</span>
          <ChevronDown
            className={`w-3 h-3 text-muted transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {open && (
          <div
            role="menu"
            aria-label="Select language"
            className="jr-lang-menu absolute right-0 mt-1.5 w-32 rounded-xl border border-subtle bg-surface shadow-lg p-1 z-50"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = opt.code === language;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onLanguageChange(opt.code);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[11.5px] font-semibold transition text-left ${
                    active
                      ? 'bg-banner text-banner-text border border-banner-border'
                      : 'text-secondary hover:bg-surface-muted'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-[10.5px]">{opt.code}</span>
                    <span>{opt.name}</span>
                  </span>
                  {active && <Check className="w-3.5 h-3.5 text-active-text shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Theme Toggle Button (Sun for light theme, Moon for dark theme) */}
      <button
        type="button"
        onClick={toggleTheme}
        title={theme === 'light' ? 'Light theme (click for Dark)' : 'Dark theme (click for Light)'}
        aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
        className={`${iconBtnSize} inline-flex items-center justify-center rounded-lg border border-subtle bg-surface-muted hover:bg-banner transition shrink-0`}
      >
        {theme === 'light' ? (
          <Sun className="w-3.5 h-3.5 text-amber-500" />
        ) : (
          <Moon className="w-3.5 h-3.5 text-sky-400" />
        )}
      </button>
    </div>
  );
};
