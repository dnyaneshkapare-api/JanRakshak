import React, { useState } from 'react';
import {
  Ambulance,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  AmbulanceCareTier,
  AmbulanceUnit,
  AmbulanceVehicleType,
  Language,
  OwnershipTier,
} from '../../shared/types';
import {
  I18N,
  translateCareTier,
  translateOwnership,
  translateVehicleType,
  translateZone,
} from '../../shared/i18n';
import { AppHeader } from '../AppHeader';

interface OperatorPortalAuthProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  onBack: () => void;
  ambulances: AmbulanceUnit[];
  onSignIn: (ambulanceId: string) => void;
  onRegister: (payload: {
    mobile: string;
    vehiclePlate: string;
    ownership: OwnershipTier;
    careTier: AmbulanceCareTier;
    vehicleType: AmbulanceVehicleType;
    driverName: string;
    zone: AmbulanceUnit['zone'];
  }) => Promise<AmbulanceUnit>;
}

export const OperatorPortalAuth: React.FC<OperatorPortalAuthProps> = ({
  language,
  onLanguageChange,
  onBack,
  ambulances,
  onSignIn,
  onRegister,
}) => {
  const t = I18N[language];
  const [tab, setTab] = useState<'signin' | 'register'>('signin');
  const [mobile, setMobile] = useState('9822010401');
  const [ambId, setAmbId] = useState(ambulances[0]?.id || 'AMB-MH12-04');
  const [remember, setRemember] = useState(true);

  const [regMobile, setRegMobile] = useState('');
  const [driverName, setDriverName] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('MH-12-AB-1234');
  const [ownership, setOwnership] = useState<OwnershipTier>('Charitable');
  const [careTier, setCareTier] = useState<AmbulanceCareTier>('Standard');
  const [vehicleType, setVehicleType] = useState<AmbulanceVehicleType>('Small Van');
  const [zone, setZone] = useState<AmbulanceUnit['zone']>('Pune City');
  const [aadhaarFile, setAadhaarFile] = useState<string>('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [regError, setRegError] = useState('');

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    onSignIn(ambId.trim().toUpperCase() || 'AMB-MH12-04');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setRegError(t.aadhaarSizeError);
      return;
    }
    setRegError('');
    setAadhaarFile(file.name);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setRegError(t.uidaiConsentError);
      return;
    }
    setSubmitting(true);
    setRegError('');
    try {
      const created = await onRegister({
        mobile: regMobile || '9822098765',
        vehiclePlate: vehiclePlate || 'MH-12-AB-1234',
        ownership,
        careTier,
        vehicleType,
        driverName: driverName || 'Certified EMT Operator',
        zone,
      });
      onSignIn(created.id);
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-white overflow-y-auto">
      <AppHeader
        title={t.operatorPortalTitle}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <div className="flex flex-col flex-1 px-5 pt-5 pb-4">
        <div className="flex justify-center mb-4">
          <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] flex items-center justify-center">
            <Ambulance className="w-6 h-6 text-[#10B981]" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5F9] rounded-xl mb-5">
          <button
            type="button"
            onClick={() => setTab('signin')}
            className={`py-2 text-[12.5px] font-bold rounded-lg transition ${
              tab === 'signin'
                ? 'bg-[#10B981] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.signInTab}
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`py-2 text-[12.5px] font-bold rounded-lg transition ${
              tab === 'register'
                ? 'bg-[#10B981] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.registerTab}
          </button>
        </div>

        {tab === 'signin' ? (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="text-center mb-2">
              <h2 className="text-[19px] font-extrabold text-slate-900">
                {t.ambulanceSignIn}
              </h2>
              <p className="text-[11.5px] text-slate-500">
                {t.ambulanceSignInSub}
              </p>
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                {t.registeredMobile}
              </label>
              <div className="flex items-center border border-[#E2E8F0] rounded-xl overflow-hidden focus-within:border-[#10B981]">
                <span className="px-3 py-2.5 bg-[#F8FAFC] border-r border-[#E2E8F0] text-[12.5px] font-semibold">
                  +91
                </span>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder={t.mobilePlaceholder}
                  className="w-full px-3 py-2.5 text-[13px] focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                {t.ambulanceIdLabel}
              </label>
              <select
                value={ambId}
                onChange={(e) => setAmbId(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#E2E8F0] rounded-xl text-[13px] font-medium bg-white focus:border-[#10B981] focus:outline-none"
              >
                {ambulances.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} · {translateVehicleType(language, a.vehicleType || 'Small Van')} ·{' '}
                    {translateOwnership(language, a.ownership)} — {a.driverName}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 text-[12px] text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 accent-[#10B981]"
              />
              {t.rememberDevice}
            </label>

            <button
              type="submit"
              className="w-full min-h-[46px] bg-[#10B981] hover:bg-[#059669] text-white font-bold text-[13.5px] rounded-xl flex items-center justify-center gap-2 transition"
            >
              {t.signInToDuty}
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-center text-[11.5px] text-slate-500 pt-2">
              {t.newAmbulancePrompt}{' '}
              <button
                type="button"
                onClick={() => setTab('register')}
                className="font-bold text-[#059669] hover:underline"
              >
                {t.registerNow}
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <div className="text-center">
              <h2 className="text-[18px] font-extrabold text-slate-900">
                {t.ambulanceRegistration}
              </h2>
              <p className="text-[11px] text-slate-500">
                {t.ambulanceRegistrationSub}
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {t.driverNameLabel}
              </label>
              <input
                type="text"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder={t.driverNamePlaceholder}
                className="w-full px-3 py-2 border border-[#E2E8F0] rounded-xl text-[12.5px] focus:border-[#10B981] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {t.mobileForOtp}
              </label>
              <div className="flex items-center border border-[#E2E8F0] rounded-xl overflow-hidden focus-within:border-[#10B981]">
                <span className="px-2.5 py-2 bg-[#F8FAFC] border-r border-[#E2E8F0] text-[12px] font-semibold">
                  +91
                </span>
                <input
                  type="tel"
                  value={regMobile}
                  onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder={t.mobilePlaceholder}
                  className="w-full px-2.5 py-2 text-[12.5px] focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {t.aadhaarUploadLabel}
              </label>
              <label className="flex flex-col items-center justify-center p-3 border border-dashed border-slate-300 bg-[#F8FAFC] hover:border-[#10B981] rounded-xl cursor-pointer transition text-center">
                <Upload className="w-4 h-4 text-[#059669] mb-1" />
                <span className="text-[11.5px] font-semibold text-slate-700">
                  {aadhaarFile
                    ? `${t.aadhaarUploadedPrefix} ${aadhaarFile}`
                    : t.aadhaarUploadPrompt}
                </span>
                <span className="text-[10px] text-slate-400">{t.aadhaarUploadHint}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[10.5px] font-semibold text-[#059669] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg py-1 px-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t.uidaiVerifiedBadge}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t.vehicleNumber}
                </label>
                <input
                  type="text"
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                  placeholder="MH-12-AB-1234"
                  className="w-full px-2.5 py-2 border border-[#E2E8F0] rounded-xl text-[12px] font-mono uppercase focus:border-[#10B981] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t.serviceType}
                </label>
                <select
                  value={ownership}
                  onChange={(e) => setOwnership(e.target.value as OwnershipTier)}
                  className="w-full px-2 py-2 border border-[#E2E8F0] rounded-xl text-[12px] font-medium bg-white focus:border-[#10B981] focus:outline-none"
                >
                  <option value="Government">{translateOwnership(language, 'Government')} ({t.freeLabel})</option>
                  <option value="Charitable">{translateOwnership(language, 'Charitable')} ({t.freeLabel})</option>
                  <option value="Private">{translateOwnership(language, 'Private')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t.careTierLabel}
                </label>
                <select
                  value={careTier}
                  onChange={(e) => setCareTier(e.target.value as AmbulanceCareTier)}
                  className="w-full px-2 py-2 border border-[#E2E8F0] rounded-xl text-[12px] font-medium bg-white"
                >
                  <option value="Standard">{translateCareTier(language, 'Standard')}</option>
                  <option value="ICU">{translateCareTier(language, 'ICU')}</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t.baseZoneLabel}
                </label>
                <select
                  value={zone}
                  onChange={(e) => setZone(e.target.value as AmbulanceUnit['zone'])}
                  className="w-full px-2 py-2 border border-[#E2E8F0] rounded-xl text-[12px] font-medium bg-white"
                >
                  <option value="Pune City">{translateZone(language, 'Pune City')}</option>
                  <option value="Katraj">{translateZone(language, 'Katraj')}</option>
                  <option value="Hadapsar">{translateZone(language, 'Hadapsar')}</option>
                  <option value="Kothrud">{translateZone(language, 'Kothrud')}</option>
                  <option value="Shivajinagar">{translateZone(language, 'Shivajinagar')}</option>
                  <option value="Baner">{translateZone(language, 'Baner')}</option>
                  <option value="Wakad">{translateZone(language, 'Wakad')}</option>
                  <option value="Viman Nagar">{translateZone(language, 'Viman Nagar')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {t.vehicleTypeLabel}
              </label>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as AmbulanceVehicleType)}
                className="w-full px-2.5 py-2 border border-[#E2E8F0] rounded-xl text-[12px] font-medium bg-white focus:border-[#10B981] focus:outline-none"
              >
                <option value="Small Van">{t.vehicleTypeSmallOpt}</option>
                <option value="Large Van">{t.vehicleTypeLargeOpt}</option>
              </select>
            </div>

            <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="w-4 h-4 accent-[#10B981] mt-0.5 shrink-0"
              />
              <span>{t.uidaiConsentText}</span>
            </label>

            {regError && <p className="text-[11px] font-medium text-red-600">{regError}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] bg-[#10B981] hover:bg-[#059669] disabled:opacity-60 text-white font-bold text-[12.5px] rounded-xl flex items-center justify-center gap-1.5 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              {submitting ? t.verifyingLabel : t.registerSubmit}
            </button>
          </form>
        )}

        <div className="mt-auto pt-4 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
          <Lock className="w-3 h-3" />
          {t.encryptedDispatchNote}
        </div>
      </div>
    </div>
  );
};
