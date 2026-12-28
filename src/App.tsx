import { useEffect, useState } from 'react';
import { Language, UserRole } from './shared/types';
import { I18N } from './shared/i18n';
import { useJanRakshakState } from './hooks/useJanRakshakState';
import { MobileFrame } from './components/MobileFrame';
import { LandingScreen } from './components/auth/LandingScreen';
import { CitizenLogin } from './components/auth/CitizenLogin';
import { OperatorPortalAuth } from './components/auth/OperatorPortalAuth';
import { HospitalLogin } from './components/auth/HospitalLogin';
import { AdminLogin } from './components/auth/AdminLogin';
import { CitizenHomeScreen } from './components/citizen/CitizenHomeScreen';
import { LiveTrackingScreen } from './components/citizen/LiveTrackingScreen';
import { HospitalTrackerScreen } from './components/citizen/HospitalTrackerScreen';
import { ProfileVaultScreen } from './components/citizen/ProfileVaultScreen';
import { RidePaymentScreen } from './components/citizen/RidePaymentScreen';
import { PaymentHistoryScreen } from './components/citizen/PaymentHistoryScreen';
import { OfflineDirectoryScreen } from './components/citizen/OfflineDirectoryScreen';
import { OperatorDutyConsole } from './components/operator/OperatorDutyConsole';
import { HospitalEarlyVerifyPortal } from './components/hospital/HospitalEarlyVerifyPortal';
import { AdminDashboard } from './components/admin/AdminDashboard';

type CitizenView = 'home' | 'tracking' | 'hospitals' | 'profile' | 'payment' | 'history' | 'offline';

export default function App() {
  const {
    state,
    connected,
    loading,
    error,
    refetch,
    bookDispatch,
    selectHospital,
    updateDispatchStatus,
    declineDispatch,
    sendMessage,
    completePayment,
    updateProfile,
    registerOperator,
    setOperatorAvailability,
    selectDispatchRoute,
    payDriverFromHospital,
    updateHospitalBeds,
    updateDocVerification,
    cancelDispatch,
    triggerSim,
  } = useJanRakshakState();

  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('janrakshak_lang');
      if (saved === 'EN' || saved === 'HI' || saved === 'MR') return saved;
    } catch {
      // ignore storage errors
    }
    return 'EN';
  });

  const setLanguage = (next: Language) => {
    setLanguageState(next);
    try {
      localStorage.setItem('janrakshak_lang', next);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = language === 'HI' ? 'hi' : language === 'MR' ? 'mr' : 'en';
  }, [language]);

  const t = I18N[language];
  const [role, setRole] = useState<UserRole>('landing');
  const [authed, setAuthed] = useState(false);
  const [citizenView, setCitizenView] = useState<CitizenView>('home');
  const [activeDispatchId, setActiveDispatchId] = useState<string | null>(null);
  const [paymentDispatchId, setPaymentDispatchId] = useState<string | null>(null);
  const [operatorUnitId, setOperatorUnitId] = useState<string>('AMB-MH12-04');
  const [hospitalId, setHospitalId] = useState<string>('HOSP-RUBY');
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [globalOfflineOpen, setGlobalOfflineOpen] = useState(false);

  // Listen to Google Maps quota events (Demo Key safe degradation banner)
  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const resetToLanding = () => {
    setRole('landing');
    setAuthed(false);
    setGlobalOfflineOpen(false);
    setCitizenView('home');
  };

  const quotaBanner = quotaExceeded ? (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs text-center sticky top-0 z-50 shadow-xs">
      <span>
        Google Maps Platform quota reached. If you are the app owner, visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-amber-950 hover:text-amber-800"
        >
          maps developer site
        </a>{' '}
        for instructions to update your account. Using interactive Pune map fallback seamlessly.
      </span>
    </div>
  ) : null;

  if (globalOfflineOpen) {
    return (
      <>
        {quotaBanner}
        <MobileFrame roleLabel={t.offlineDirectory} onSwitchRole={resetToLanding}>
          <OfflineDirectoryScreen
            language={language}
            onLanguageChange={setLanguage}
            onBack={() => setGlobalOfflineOpen(false)}
          />
        </MobileFrame>
      </>
    );
  }

  if (loading) {
    return (
      <>
        {quotaBanner}
        <MobileFrame>
          <div className="flex flex-col flex-1 items-center justify-center p-6 text-center bg-surface">
            <div className="w-10 h-10 rounded-full border-3 border-banner border-t-cta animate-spin mb-3" />
            <p className="text-[13px] font-semibold text-secondary">{t.loadingDispatch}</p>
          </div>
        </MobileFrame>
      </>
    );
  }

  if (!state) {
    return (
      <>
        {quotaBanner}
        <MobileFrame>
          <div className="flex flex-col flex-1 items-center justify-center p-6 text-center bg-surface gap-3">
            <div className="w-12 h-12 rounded-2xl bg-critical border border-red-300/70 flex items-center justify-center text-critical-text text-lg font-extrabold">
              !
            </div>
            <div>
              <h2 className="text-[15px] font-extrabold text-primary">{t.serverUnreachable}</h2>
              <p className="text-[12px] text-muted mt-1">
                {error || t.serverUnreachableSub}
              </p>
            </div>
            <div className="flex flex-col w-full max-w-[240px] gap-2 mt-1">
              <button
                type="button"
                onClick={() => void refetch()}
                className="w-full py-2.5 rounded-xl bg-cta hover:bg-cta-hover text-white text-[13px] font-bold transition"
              >
                {t.retryConnection}
              </button>
              <button
                type="button"
                onClick={() => setGlobalOfflineOpen(true)}
                className="w-full py-2.5 rounded-xl border border-subtle bg-surface-muted text-primary text-[12px] font-semibold hover:bg-banner transition"
              >
                {t.openOfflineDir}
              </button>
            </div>
          </div>
        </MobileFrame>
      </>
    );
  }

  const activeDispatch =
    state.dispatches.find((d) => d.id === activeDispatchId && d.status !== 'COMPLETED') ||
    state.dispatches.find((d) => d.status === 'EN_ROUTE' || d.status === 'PICKED_UP') ||
    state.dispatches.find((d) => d.status !== 'COMPLETED');

  const paymentDispatch =
    (paymentDispatchId ? state.dispatches.find((d) => d.id === paymentDispatchId) : undefined) ||
    activeDispatch;

  const pendingPaymentsCount = state.dispatches.filter((d) => d.paymentStatus === 'PENDING').length;

  const operatorDispatch = state.dispatches.find(
    (d) => d.status !== 'COMPLETED' && d.assignedAmbulanceIds.includes(operatorUnitId)
  );

  const hospitalDispatch =
    state.dispatches.find((d) => d.status !== 'COMPLETED' && d.hospitalId === hospitalId) ||
    state.dispatches.find((d) => d.hospitalId === hospitalId) ||
    activeDispatch;

  // Full-width Admin Desktop Dashboard (when authenticated as Admin)
  if (role === 'admin' && authed) {
    return (
      <>
        {quotaBanner}
        <AdminDashboard
          language={language}
          onLanguageChange={setLanguage}
          state={state}
          connected={connected}
          quotaExceeded={quotaExceeded}
          onExit={resetToLanding}
          onTriggerSim={triggerSim}
        />
      </>
    );
  }

  // Mobile-Frame Portals: Landing, Auth, Citizen, Operator, Hospital
  const roleLabel =
    role === 'landing'
      ? t.appName
      : role === 'citizen'
      ? t.roleCitizen
      : role === 'operator'
      ? t.roleAmbulance
      : role === 'hospital'
      ? t.roleHospital
      : t.roleAdmin;

  return (
    <>
      {quotaBanner}
      <MobileFrame roleLabel={roleLabel} onSwitchRole={role !== 'landing' ? resetToLanding : undefined}>
        {/* Role Landing Screen */}
        {role === 'landing' && (
          <LandingScreen
            language={language}
            onLanguageChange={setLanguage}
            onSelectRole={(r) => {
              setRole(r);
              setAuthed(false);
            }}
            onOpenOffline={() => setGlobalOfflineOpen(true)}
          />
        )}

        {/* Auth Portals */}
        {role === 'citizen' && !authed && (
          <CitizenLogin
            language={language}
            onLanguageChange={setLanguage}
            onBack={resetToLanding}
            onAuthenticated={() => {
              setAuthed(true);
              setCitizenView('home');
            }}
          />
        )}

        {role === 'operator' && !authed && (
          <OperatorPortalAuth
            language={language}
            onLanguageChange={setLanguage}
            onBack={resetToLanding}
            ambulances={state.ambulances}
            onSignIn={(id) => {
              setOperatorUnitId(id);
              setAuthed(true);
            }}
            onRegister={registerOperator}
          />
        )}

        {role === 'hospital' && !authed && (
          <HospitalLogin
            language={language}
            onLanguageChange={setLanguage}
            onBack={resetToLanding}
            hospitals={state.hospitals}
            onAuthenticated={(id) => {
              setHospitalId(id);
              setAuthed(true);
            }}
          />
        )}

        {role === 'admin' && !authed && (
          <AdminLogin
            language={language}
            onLanguageChange={setLanguage}
            onBack={resetToLanding}
            onAuthenticated={() => setAuthed(true)}
          />
        )}

        {/* Authenticated Citizen App (6 Screens) */}
        {role === 'citizen' && authed && citizenView === 'home' && (
          <CitizenHomeScreen
            language={language}
            onLanguageChange={setLanguage}
            profile={state.profile}
            ambulances={state.ambulances}
            hospitals={state.hospitals}
            roadClosures={state.roadClosures}
            quotaExceeded={quotaExceeded}
            onBook={async (payload) => {
              const created = await bookDispatch(payload);
              setActiveDispatchId(created.id);
              setCitizenView('tracking');
            }}
            onOpenProfile={() => setCitizenView('profile')}
            onOpenHospitals={() => setCitizenView('hospitals')}
            onOpenOffline={() => setCitizenView('offline')}
            onOpenPayments={() => setCitizenView('history')}
            pendingPaymentsCount={pendingPaymentsCount}
            onBackToRoles={resetToLanding}
          />
        )}

        {role === 'citizen' && authed && citizenView === 'tracking' && activeDispatch && (
          <LiveTrackingScreen
            language={language}
            onLanguageChange={setLanguage}
            dispatch={activeDispatch}
            ambulance={state.ambulances.find((a) => a.id === activeDispatch.primaryAmbulanceId)}
            hospital={state.hospitals.find((h) => h.id === activeDispatch.hospitalId)}
            allAmbulances={state.ambulances}
            hospitals={state.hospitals}
            roadClosures={state.roadClosures}
            quotaExceeded={quotaExceeded}
            onBack={() => setCitizenView('home')}
            onOpenHospitals={() => setCitizenView('hospitals')}
            onOpenProfile={() => setCitizenView('profile')}
            onOpenPayment={() => {
              setPaymentDispatchId(activeDispatch.id);
              setCitizenView('payment');
            }}
            onSendMessage={(text) => sendMessage(activeDispatch.id, 'citizen', text)}
            onCancel={async (dispatchId) => {
              await cancelDispatch(dispatchId);
              setActiveDispatchId(null);
              setCitizenView('home');
            }}
          />
        )}

        {role === 'citizen' && authed && citizenView === 'tracking' && !activeDispatch && (
          <CitizenHomeScreen
            language={language}
            onLanguageChange={setLanguage}
            profile={state.profile}
            ambulances={state.ambulances}
            hospitals={state.hospitals}
            roadClosures={state.roadClosures}
            quotaExceeded={quotaExceeded}
            onBook={async (payload) => {
              const created = await bookDispatch(payload);
              setActiveDispatchId(created.id);
              setCitizenView('tracking');
            }}
            onOpenProfile={() => setCitizenView('profile')}
            onOpenHospitals={() => setCitizenView('hospitals')}
            onOpenOffline={() => setCitizenView('offline')}
            onOpenPayments={() => setCitizenView('history')}
            pendingPaymentsCount={pendingPaymentsCount}
            onBackToRoles={resetToLanding}
          />
        )}

        {role === 'citizen' && authed && citizenView === 'hospitals' && (
          <HospitalTrackerScreen
            language={language}
            onLanguageChange={setLanguage}
            hospitals={state.hospitals}
            activeDispatch={activeDispatch}
            onBack={() => setCitizenView(activeDispatch ? 'tracking' : 'home')}
            onConfirmHospital={async (hospId) => {
              if (activeDispatch) {
                await selectHospital(activeDispatch.id, hospId);
                setCitizenView('tracking');
              } else {
                setCitizenView('home');
              }
            }}
          />
        )}

        {role === 'citizen' && authed && citizenView === 'profile' && (
          <ProfileVaultScreen
            language={language}
            onLanguageChange={setLanguage}
            profile={state.profile}
            onBack={() => setCitizenView(activeDispatch ? 'tracking' : 'home')}
            onSaveProfile={async (updated) => {
              await updateProfile(updated);
            }}
            onOpenPayments={() => setCitizenView('history')}
          />
        )}

        {role === 'citizen' && authed && citizenView === 'history' && (
          <PaymentHistoryScreen
            language={language}
            onLanguageChange={setLanguage}
            dispatches={state.dispatches}
            ambulances={state.ambulances}
            hospitals={state.hospitals}
            onBack={() => setCitizenView('home')}
            onSelectTripForPayment={(id) => {
              setPaymentDispatchId(id);
              setCitizenView('payment');
            }}
          />
        )}

        {role === 'citizen' && authed && citizenView === 'payment' && paymentDispatch && (
          <RidePaymentScreen
            language={language}
            onLanguageChange={setLanguage}
            dispatch={paymentDispatch}
            ambulance={state.ambulances.find((a) => a.id === paymentDispatch.primaryAmbulanceId)}
            hospital={state.hospitals.find((h) => h.id === paymentDispatch.hospitalId)}
            onBack={() => setCitizenView('history')}
            onComplete={async (method) => {
              await completePayment(paymentDispatch.id, method);
              if (activeDispatchId === paymentDispatch.id) {
                setActiveDispatchId(null);
              }
              setCitizenView('history');
            }}
          />
        )}

        {role === 'citizen' && authed && citizenView === 'offline' && (
          <OfflineDirectoryScreen
            language={language}
            onLanguageChange={setLanguage}
            onBack={() => setCitizenView('home')}
          />
        )}

        {/* Authenticated Ambulance Operator Duty Console */}
        {role === 'operator' && authed && (
          <OperatorDutyConsole
            language={language}
            onLanguageChange={setLanguage}
            unit={state.ambulances.find((a) => a.id === operatorUnitId)}
            dispatch={operatorDispatch}
            hospital={
              operatorDispatch
                ? state.hospitals.find((h) => h.id === operatorDispatch.hospitalId)
                : undefined
            }
            onBack={resetToLanding}
            onAdvanceStatus={async (id, st) => {
              await updateDispatchStatus(id, st);
            }}
            onDecline={async (dId, aId) => {
              await declineDispatch(dId, aId, 'Operator declined duty call');
            }}
            onToggleAvailability={async (ambId, available) => {
              await setOperatorAvailability(ambId, available);
            }}
            onSelectRoute={async (dId, routeId) => {
              await selectDispatchRoute(dId, routeId);
            }}
          />
        )}

        {/* Authenticated Hospital Staff Early Verification Portal */}
        {role === 'hospital' && authed && (
          <HospitalEarlyVerifyPortal
            language={language}
            onLanguageChange={setLanguage}
            hospital={state.hospitals.find((h) => h.id === hospitalId)}
            dispatch={hospitalDispatch}
            ambulance={
              hospitalDispatch
                ? state.ambulances.find((a) => a.id === hospitalDispatch.primaryAmbulanceId)
                : undefined
            }
            onBack={resetToLanding}
            onUpdateDoc={async (dId, payload) => {
              await updateDocVerification(dId, payload);
            }}
            onUpdateBeds={async (hId, payload) => {
              await updateHospitalBeds(hId, payload);
            }}
            onPayDriver={async (dId, method) => {
              await payDriverFromHospital(dId, method);
            }}
          />
        )}
      </MobileFrame>
    </>
  );
}
