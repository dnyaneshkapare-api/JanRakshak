import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  ChevronRight,
  Clock,
  MessageSquare,
  PhoneCall,
  Send,
  Share2,
  Star,
  UserRound,
  X,
} from 'lucide-react';
import {
  ActiveDispatch,
  AmbulanceUnit,
  HospitalFacility,
  Language,
  RoadClosure,
} from '../../shared/types';
import {
  I18N,
  translateCareTier,
  translateInsurance,
  translateOwnership,
  translateStatus,
  translateVehicleType,
} from '../../shared/i18n';
import { JanRakshakMap } from '../../maps/JanRakshakMap';
import { ImageWithFallback } from '../ImageWithFallback';
import { AppHeader } from '../AppHeader';

interface LiveTrackingScreenProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  dispatch: ActiveDispatch;
  ambulance?: AmbulanceUnit;
  hospital?: HospitalFacility;
  allAmbulances: AmbulanceUnit[];
  hospitals: HospitalFacility[];
  roadClosures: RoadClosure[];
  quotaExceeded: boolean;
  onBack: () => void;
  onOpenHospitals: () => void;
  onOpenProfile: () => void;
  onOpenPayment: () => void;
  onCancel: (dispatchId: string) => Promise<void>;
  onSendMessage: (text: string) => Promise<void>;
}

const CANCEL_WINDOW_SECONDS = 60;

function formatCountdown(secs: number): string {
  const clamped = Math.max(0, secs);
  const mm = String(Math.floor(clamped / 60)).padStart(2, '0');
  const ss = String(clamped % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export const LiveTrackingScreen: React.FC<LiveTrackingScreenProps> = ({
  language,
  onLanguageChange,
  dispatch,
  ambulance,
  hospital,
  allAmbulances,
  hospitals,
  roadClosures,
  quotaExceeded,
  onBack,
  onOpenHospitals,
  onOpenProfile,
  onOpenPayment,
  onCancel,
  onSendMessage,
}) => {
  const t = I18N[language];
  const [chatOpen, setChatOpen] = useState(false);
  const [chatText, setChatText] = useState('');
  const [shareToast, setShareToast] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const computeRemaining = () => {
    const createdMs = new Date(dispatch.createdAt).getTime();
    if (!Number.isFinite(createdMs)) return 0;
    const elapsed = Math.floor((Date.now() - createdMs) / 1000);
    return Math.max(0, CANCEL_WINDOW_SECONDS - elapsed);
  };

  const [secondsLeft, setSecondsLeft] = useState<number>(() => computeRemaining());

  useEffect(() => {
    setSecondsLeft(computeRemaining());
    const id = window.setInterval(() => {
      const next = computeRemaining();
      setSecondsLeft(next);
      if (next <= 0) {
        window.clearInterval(id);
      }
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch.id, dispatch.createdAt]);

  const canCancelStatus =
    dispatch.status === 'EN_ROUTE' || dispatch.status === 'ASSIGNED';
  const showCancelButton = canCancelStatus && secondsLeft > 0;

  const handleCancelBooking = async () => {
    if (!showCancelButton || cancelling) return;
    setCancelling(true);
    setCancelError('');
    try {
      await onCancel(dispatch.id);
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : t.serverUnreachable);
    } finally {
      setCancelling(false);
    }
  };

  const handleShare = async () => {
    const shareMsg = `${t.appName} (${dispatch.tripCode}): ${ambulance?.id || ''} → ${hospital?.name || ''}. ETA ${dispatch.leg1EtaMinutes} ${t.min}.`;
    try {
      await navigator.clipboard?.writeText(shareMsg);
      setShareToast(t.shareCopied);
    } catch {
      setShareToast(`${t.shareReady} ${dispatch.tripCode}`);
    }
    setTimeout(() => setShareToast(''), 2800);
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    await onSendMessage(chatText.trim());
    setChatText('');
  };

  const mapAmbulances = allAmbulances.filter((a) => dispatch.assignedAmbulanceIds.includes(a.id));
  const currentEta = dispatch.status === 'PICKED_UP' ? dispatch.leg2EtaMinutes : dispatch.leg1EtaMinutes;
  const stepIndex =
    dispatch.status === 'AT_HOSPITAL' || dispatch.status === 'COMPLETED'
      ? 2
      : dispatch.status === 'PICKED_UP'
      ? 1
      : 0;

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 bg-surface overflow-hidden relative transition-colors">
      <AppHeader
        title={`${t.enRouteTitle} (${currentEta} ${t.min})`}
        subtitle={`${dispatch.tripCode} · ${dispatch.rerouted ? t.reroutedSub : t.bypassingCongestionSub}`}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      {/* Full Live Map with Two-Leg Polylines */}
      <div className="relative flex-1 min-h-[210px] basis-[240px] w-full overflow-hidden">
        <div className="absolute inset-0">
          <JanRakshakMap
            ambulances={mapAmbulances.length > 0 ? mapAmbulances : ambulance ? [ambulance] : []}
            hospitals={hospital ? [hospital] : hospitals.slice(0, 3)}
            pickupLocation={dispatch.pickupLocation}
            pickupLabel={t.patientLocationPin}
            selectedHospitalId={dispatch.hospitalId}
            leg1Path={dispatch.leg1Path}
            leg2Path={dispatch.leg2Path}
            roadClosures={roadClosures}
            rerouted={dispatch.rerouted}
            quotaExceeded={quotaExceeded}
            defaultZoom={13}
            language={language}
          />
        </div>

        {/* Route Leg Pills */}
        <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <div className="bg-surface/95 border border-subtle rounded-lg px-2.5 py-1 shadow-xs text-[10.5px] font-bold text-primary tabular-nums">
            {t.leg1Label}: {dispatch.leg1DistanceKm} {t.km} · {dispatch.leg1EtaMinutes} {t.min}
          </div>
          <div className="bg-banner/95 border border-banner-border rounded-lg px-2.5 py-1 shadow-xs text-[10.5px] font-bold text-banner-text tabular-nums">
            {t.leg2Label}: {dispatch.leg2DistanceKm} {t.km} · {dispatch.leg2EtaMinutes} {t.min}
          </div>
        </div>
      </div>

      {/* Simplified Bottom Driver & Trip Status Card */}
      <div className="bg-surface border-t border-subtle px-4 pt-3 pb-3.5 space-y-2.5 shadow-[0_-6px_20px_rgba(15,23,42,0.08)] max-h-[52dvh] md:max-h-none overflow-y-auto shrink-0 transition-colors">
        {shareToast && (
          <div className="p-2 rounded-lg bg-banner border border-banner-border text-[11px] font-semibold text-banner-text text-center">
            {shareToast}
          </div>
        )}

        {dispatch.rerouted && dispatch.rerouteReason && (
          <div className="p-2 rounded-lg bg-critical border border-red-300/60 text-[11px] font-semibold text-critical-text flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{dispatch.rerouteReason}</span>
          </div>
        )}

        {/* Driver Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <ImageWithFallback
              src={ambulance?.driverAvatar}
              alt={ambulance?.driverName || t.assignedDriver}
              fallbackText={ambulance?.driverName || 'DR'}
              className="w-11 h-11 rounded-full object-cover border border-subtle shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[13.5px] font-extrabold text-primary truncate">
                  {ambulance?.driverName || t.assignedDriver}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-secondary tabular-nums">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {ambulance?.driverRating || 4.9}
                </span>
              </div>
              <div className="text-[10.5px] text-muted font-mono truncate">
                {ambulance?.id} · {ambulance?.vehiclePlate}
              </div>
              <div className="text-[10.5px] font-semibold text-active-text truncate">
                {translateVehicleType(language, ambulance?.vehicleType || 'Small Van')} ·{' '}
                {translateCareTier(language, ambulance?.careTier || 'Standard')} ·{' '}
                {ambulance?.ownership === 'Private'
                  ? t.privateFareTag
                  : `${translateOwnership(language, ambulance?.ownership || 'Government')} · ${t.freeTag}`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setChatOpen(true)}
            aria-label={t.messageEmtTitle}
            className="w-9 h-9 rounded-xl border border-subtle bg-surface-muted hover:bg-banner text-secondary flex items-center justify-center transition shrink-0"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>

        {/* Clean 3-Step Visual Progress Bar */}
        <div className="p-2.5 rounded-xl bg-surface-muted border border-subtle">
          <div className="flex items-center justify-between text-[10.5px] mb-2">
            <span className="font-bold text-primary">{t.dispatchStatusLabel}</span>
            <span className="font-semibold text-active-text">
              {translateStatus(language, dispatch.status)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center">
            {[
              { label: t.stepPickup, active: stepIndex >= 0 },
              { label: t.stepPickedUp, active: stepIndex >= 1 },
              { label: t.stepHospital, active: stepIndex >= 2 },
            ].map((s, idx) => (
              <div key={idx} className="space-y-1">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    s.active ? 'bg-active' : 'bg-subtle'
                  }`}
                />
                <div
                  className={`text-[10px] font-bold truncate ${
                    s.active ? 'text-active-text' : 'text-muted'
                  }`}
                >
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Hospital Summary Card */}
        <button
          type="button"
          onClick={onOpenHospitals}
          className="w-full p-2.5 rounded-xl border border-subtle hover:border-active bg-surface flex items-center justify-between text-left transition"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="w-4 h-4 text-active-text shrink-0" />
            <div className="min-w-0">
              <div className="text-[12px] font-bold text-primary truncate">
                {hospital?.name || t.hospitalBedsBtn} · {dispatch.reservedBedCode}
              </div>
              <div className="text-[10.5px] text-muted tabular-nums truncate">
                {t.icuLabel}: {hospital?.icuBedsAvailable ?? 0} · {t.generalLabel}: {hospital?.generalBedsAvailable ?? 0} ·{' '}
                {translateInsurance(language, hospital?.insuranceAccepted || 'Cashless')}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted shrink-0" />
        </button>

        {/* Primary Action */}
        <a
          href={`tel:${ambulance?.driverPhone || '108'}`}
          className="w-full min-h-[44px] bg-cta hover:bg-cta-hover text-white font-bold text-[12.5px] rounded-xl flex items-center justify-center gap-2 transition"
        >
          <PhoneCall className="w-4 h-4" />
          {t.callAmbulanceDriver}
        </a>

        {/* 1-Minute (60-Second) Cancellation Countdown Control */}
        {cancelError && (
          <p className="text-[11px] font-semibold text-cta text-center">{cancelError}</p>
        )}
        {showCancelButton ? (
          <button
            type="button"
            disabled={cancelling}
            onClick={handleCancelBooking}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-red-300/80 bg-critical hover:opacity-90 disabled:opacity-60 text-critical-text text-[12px] font-extrabold flex items-center justify-center gap-2 transition tabular-nums"
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {cancelling
                ? t.cancellingBooking
                : `${t.cancelBookingLabel} (${formatCountdown(secondsLeft)} ${t.remainingWord})`}
            </span>
          </button>
        ) : (
          <div className="w-full py-2 px-3 rounded-xl bg-surface-muted border border-subtle text-[11px] font-semibold text-muted text-center flex items-center justify-center gap-1.5">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>{t.cancellationWindowClosed}</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={handleShare}
            className="py-2 px-1.5 rounded-lg border border-subtle bg-surface-muted text-[10px] font-bold text-primary hover:bg-banner flex items-center justify-center gap-1 truncate"
          >
            <Share2 className="w-3 h-3 shrink-0" />
            <span className="truncate">{t.shareEta}</span>
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            className="py-2 px-1.5 rounded-lg border border-subtle bg-surface-muted text-[10px] font-bold text-primary hover:bg-banner flex items-center justify-center gap-1 truncate"
          >
            <UserRound className="w-3 h-3 shrink-0" />
            <span className="truncate">{t.medInfo}</span>
          </button>
          <a
            href="tel:108"
            className="py-2 px-1.5 rounded-lg border border-red-300/60 bg-critical text-[10px] font-bold text-critical-text flex items-center justify-center gap-1 truncate"
          >
            <AlertTriangle className="w-3 h-3 shrink-0" />
            <span className="truncate">{t.sos108}</span>
          </a>
        </div>

        {dispatch.status === 'AT_HOSPITAL' || dispatch.status === 'COMPLETED' ? (
          <button
            type="button"
            onClick={onOpenPayment}
            className="w-full py-2.5 px-3 rounded-xl bg-banner border border-active text-[12px] font-extrabold text-banner-text hover:opacity-90 transition"
          >
            {t.hospitalReachedPayment}
          </button>
        ) : (
          <div className="w-full py-2 px-3 rounded-xl bg-surface-muted border border-subtle text-[11px] font-medium text-muted text-center">
            {t.paymentUnlocksOnArrival}
          </div>
        )}
      </div>

      {/* Message EMT Drawer */}
      {chatOpen && (
        <div className="absolute inset-0 z-50 bg-black/50 flex flex-col justify-end">
          <div className="bg-surface border-t border-subtle rounded-t-3xl p-4 h-[62%] flex flex-col">
            <div className="flex items-center justify-between pb-2.5 border-b border-subtle">
              <div>
                <h3 className="text-[14px] font-bold text-primary">
                  {t.messageEmtTitle} · {ambulance?.driverName}
                </h3>
                <p className="text-[10.5px] text-muted">
                  {ambulance?.id} · {t.liveSyncSub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label={t.close}
                className="p-1.5 rounded-lg hover:bg-surface-muted text-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3 space-y-2">
              {dispatch.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'citizen' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] px-3 py-2 rounded-xl text-[12px] ${
                      m.sender === 'citizen'
                        ? 'bg-active text-white'
                        : 'bg-surface-muted border border-subtle text-primary'
                    }`}
                  >
                    <p>{m.text}</p>
                    <span className="block text-[9px] opacity-75 mt-0.5">{m.time}</span>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleChatSubmit} className="flex gap-2 pt-2 border-t border-subtle">
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder={t.chatPlaceholder}
                className="flex-1 px-3 py-2 rounded-xl border border-subtle bg-surface text-primary text-[12.5px] focus:border-active focus:outline-none"
              />
              <button
                type="submit"
                className="w-10 h-10 rounded-xl bg-active text-white flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
