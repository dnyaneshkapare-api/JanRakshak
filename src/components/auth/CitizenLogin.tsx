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
    <div className="flex flex-col flex-1 bg-white overflow-y-auto">
      <AppHeader
        title={t.citizenSignInTitle}
        subtitle={t.brandSubtitle}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <div className="flex flex-col flex-1 px-6 pt-8 pb-5">
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] flex items-center justify-center mb-4">
            <Ambulance className="w-6 h-6 text-[#10B981]" />
          </div>
          <h2 className="text-[22px] font-extrabold text-slate-900 tracking-tight">
            {t.citizenSignIn}
          </h2>
          <p className="text-[12.5px] text-slate-500 mt-1.5 max-w-[260px]">
            {t.citizenSignInSub}
          </p>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                {t.mobileNumber}
              </label>
              <div className="flex items-center border border-[#E2E8F0] rounded-xl overflow-hidden focus-within:border-[#10B981]">
                <span className="px-3 py-3 bg-[#F8FAFC] border-r border-[#E2E8F0] text-[13px] font-semibold text-slate-800 whitespace-nowrap">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder={t.mobilePlaceholder}
                  className="w-full px-3 py-3 text-[13.5px] font-medium text-slate-900 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {error && <p className="text-[11.5px] font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full min-h-[48px] bg-[#10B981] hover:bg-[#059669] text-white font-bold text-[14px] rounded-xl flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition"
            >
              {t.sendOtp}
              <ArrowRight className="w-4 h-4" />
            </button>

            <label className="flex items-center gap-2 text-[12.5px] text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={keepSignedIn}
                onChange={(e) => setKeepSignedIn(e.target.checked)}
                className="w-4 h-4 accent-[#10B981] rounded"
              />
              {t.keepSignedIn}
            </label>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[12px] text-[#065F46] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              <span>
                {t.otpSentPrefix} <strong>+91 {phone}</strong> · {t.otpDemoHint}:{' '}
                <strong className="font-mono">123456</strong>
              </span>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                {t.otpLabel}
              </label>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-3 text-center font-mono text-[18px] tracking-[0.3em] border border-[#E2E8F0] rounded-xl focus:border-[#10B981] focus:outline-none tabular-nums"
              />
            </div>
            {error && <p className="text-[11.5px] font-medium text-red-600">{error}</p>}
            <button
              type="submit"
              className="w-full min-h-[48px] bg-[#10B981] hover:bg-[#059669] text-white font-bold text-[14px] rounded-xl flex items-center justify-center gap-2 transition"
            >
              {t.verifyAndEnter}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="w-full text-[12px] font-semibold text-slate-500 hover:text-slate-800 py-1"
            >
              {t.changeMobile}
            </button>
          </form>
        )}

        <div className="my-6 flex items-center gap-3 text-[10.5px] font-bold tracking-wider text-slate-400">
          <div className="h-px flex-1 bg-[#E2E8F0]" />
          <span>{t.orContinueWith}</span>
          <div className="h-px flex-1 bg-[#E2E8F0]" />
        </div>

        <button
          type="button"
          onClick={() => onAuthenticated('+91 9823044120')}
          className="w-full min-h-[46px] border border-[#E2E8F0] rounded-xl bg-white hover:bg-[#F8FAFC] text-[13.5px] font-semibold text-slate-800 flex items-center justify-center gap-2.5 transition"
        >
          <span className="w-5 h-5 rounded-full bg-[#ECFDF5] text-[#059669] font-extrabold text-[11px] flex items-center justify-center">
            G
          </span>
          {t.continueGoogle}
        </button>

        <button
          type="button"
          onClick={() => onAuthenticated('+91 9823044120')}
          className="mt-3 text-[12.5px] font-medium text-slate-600 hover:text-[#059669] py-1 transition"
        >
          {t.voiceOtp}
        </button>

        <div className="mt-auto pt-8">
          <a
            href="tel:108"
            className="w-full min-h-[46px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-red-50 hover:border-red-200 flex items-center justify-center gap-2 text-[12.5px] font-bold text-red-700 transition"
          >
            <PhoneCall className="w-4 h-4 text-red-600" />
            {t.emergency108}
          </a>
          <p className="mt-3 text-[10px] text-center text-slate-400 leading-relaxed">
            {t.termsNoticePrefix}{' '}
            <span className="text-[#059669] font-semibold">{t.termsOfService}</span>{' '}
            {t.andWord}{' '}
            <span className="text-[#059669] font-semibold">{t.privacyPolicy}</span>.
          </p>
        </div>
      </div>
    </div>
  );
};
