import React, { useState } from 'react';
import { Ambulance, ArrowRight, CheckCircle2, PhoneCall } from 'lucide-react';
import { Language } from '../../shared/types';
import { I18N } from '../../shared/i18n';
import { AppHeader } from '../AppHeader';

interface CitizenLoginProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  onBack: () => void;
  onAuthenticated: (phone: string) => void;
}

export const CitizenLogin: React.FC<CitizenLoginProps> = ({
  language,
  onLanguageChange,
  onBack,
  onAuthenticated,
}) => {
  const t = I18N[language];
  const [phone, setPhone] = useState('9823044120');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otp, setOtp] = useState('123456');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [error, setError] = useState('');

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError(t.invalidMobile);
      return;
    }
    setError('');
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim() !== '123456') {
      setError(t.invalidOtp);
      return;
    }
    setError('');
    onAuthenticated(`+91 ${phone.slice(-10)}`);
  };

  return (
    <div className="flex flex-col flex-1 bg-surface overflow-y-auto transition-colors">
      <AppHeader
        title={t.citizenSignInTitle}
        subtitle={t.brandSubtitle}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <div className="flex flex-col flex-1 px-6 pt-8 pb-5">
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-banner border border-banner-border flex items-center justify-center mb-4">
            <Ambulance className="w-6 h-6 text-active-text" />
          </div>
          <h2 className="text-[22px] font-extrabold text-primary tracking-tight">
            {t.citizenSignIn}
          </h2>
          <p className="text-[12.5px] text-muted mt-1.5 max-w-[260px]">
            {t.citizenSignInSub}
          </p>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-[12px] font-bold text-secondary mb-1.5">
                {t.mobileNumber}
              </label>
              <div className="flex items-center border border-subtle bg-surface rounded-xl overflow-hidden focus-within:border-active transition-colors">
                <span className="px-3 py-3 bg-surface-muted border-r border-subtle text-[13px] font-semibold text-primary whitespace-nowrap">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder={t.mobilePlaceholder}
                  className="w-full px-3 py-3 text-[13.5px] font-medium text-primary bg-transparent focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {error && <p className="text-[11.5px] font-medium text-cta">{error}</p>}

            <button
              type="submit"
              className="w-full min-h-[48px] bg-cta hover:bg-cta-hover text-white font-bold text-[14px] rounded-xl flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition"
            >
              {t.sendOtp}
              <ArrowRight className="w-4 h-4" />
            </button>

            <label className="flex items-center gap-2 text-[12.5px] text-secondary cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={keepSignedIn}
                onChange={(e) => setKeepSignedIn(e.target.checked)}
                className="w-4 h-4 accent-[#1D4ED8] rounded"
              />
              {t.keepSignedIn}
            </label>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="p-3 rounded-xl bg-banner border border-banner-border text-[12px] text-banner-text flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-active-text shrink-0 mt-0.5" />
              <span>
                {t.otpSentPrefix} <strong>+91 {phone}</strong> · {t.otpDemoHint}:{' '}
                <strong className="font-mono">123456</strong>
              </span>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-secondary mb-1.5">
                {t.otpLabel}
              </label>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-3 text-center font-mono text-[18px] tracking-[0.3em] border border-subtle bg-surface text-primary rounded-xl focus:border-active focus:outline-none tabular-nums"
              />
            </div>
            {error && <p className="text-[11.5px] font-medium text-cta">{error}</p>}
            <button
              type="submit"
              className="w-full min-h-[48px] bg-cta hover:bg-cta-hover text-white font-bold text-[14px] rounded-xl flex items-center justify-center gap-2 transition"
            >
              {t.verifyAndEnter}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="w-full text-[12px] font-semibold text-muted hover:text-primary py-1"
            >
              {t.changeMobile}
            </button>
          </form>
        )}

        <div className="my-6 flex items-center gap-3 text-[10.5px] font-bold tracking-wider text-muted">
          <div className="h-px flex-1 bg-subtle" />
          <span>{t.orContinueWith}</span>
          <div className="h-px flex-1 bg-subtle" />
        </div>

        <button
          type="button"
          onClick={() => onAuthenticated('+91 9823044120')}
          className="w-full min-h-[46px] border border-subtle rounded-xl bg-surface hover:bg-surface-muted text-[13.5px] font-semibold text-primary flex items-center justify-center gap-2.5 transition"
        >
          <span className="w-5 h-5 rounded-full bg-banner border border-banner-border text-active-text font-extrabold text-[11px] flex items-center justify-center">
            G
          </span>
          {t.continueGoogle}
        </button>

        <button
          type="button"
          onClick={() => onAuthenticated('+91 9823044120')}
          className="mt-3 text-[12.5px] font-medium text-secondary hover:text-active-text py-1 transition"
        >
          {t.voiceOtp}
        </button>

        <div className="mt-auto pt-8">
          <a
            href="tel:108"
            className="w-full min-h-[46px] rounded-xl border border-red-300/60 bg-critical hover:opacity-90 flex items-center justify-center gap-2 text-[12.5px] font-bold text-critical-text transition"
          >
            <PhoneCall className="w-4 h-4" />
            {t.emergency108}
          </a>
          <p className="mt-3 text-[10px] text-center text-muted leading-relaxed">
            {t.termsNoticePrefix}{' '}
            <span className="text-active-text font-semibold">{t.termsOfService}</span>{' '}
            {t.andWord}{' '}
            <span className="text-active-text font-semibold">{t.privacyPolicy}</span>.
          </p>
        </div>
      </div>
    </div>
  );
};
