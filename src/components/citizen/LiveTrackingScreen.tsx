import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  ChevronRight,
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
  onSendMessage: (text: string) => Promise<void>;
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
  onSendMessage,
}) => {
  const t = I18N[language];
  const [chatOpen, setChatOpen] = useState(false);
  const [chatText, setChatText] = useState('');
  const [shareToast, setShareToast] = useState('');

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
    <div className="flex flex-col flex-1 h-full min-h-0 bg-white overflow-hidden relative">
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
          <div className="bg-white/95 border border-[#E2E8F0] rounded-lg px-2.5 py-1 shadow-xs text-[10.5px] font-bold text-slate-800 tabular-nums">
            {t.leg1Label}: {dispatch.leg1DistanceKm} {t.km} · {dispatch.leg1EtaMinutes} {t.min}
          </div>
          <div className="bg-white/95 border border-[#A7F3D0] rounded-lg px-2.5 py-1 shadow-xs text-[10.5px] font-bold text-[#059669] tabular-nums">
            {t.leg2Label}: {dispatch.leg2DistanceKm} {t.km} · {dispatch.leg2EtaMinutes} {t.min}
          </div>
        </div>
      </div>

      {/* Simplified Bottom Driver & Trip Status Card */}
      <div className="bg-white border-t border-[#E2E8F0] px-4 pt-3 pb-3.5 space-y-2.5 shadow-[0_-6px_20px_rgba(15,23,42,0.06)] max-h-[50dvh] md:max-h-none overflow-y-auto shrink-0">
        {shareToast && (
          <div className="p-2 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] font-semibold text-[#065F46] text-center">
            {shareToast}
          </div>
        )}

        {dispatch.rerouted && dispatch.rerouteReason && (
          <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-[11px] font-semibold text-red-700 flex items-center gap-1.5">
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
              className="w-11 h-11 rounded-full object-cover border border-[#E2E8F0] shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[13.5px] font-extrabold text-slate-900 truncate">
                  {ambulance?.driverName || t.assignedDriver}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {ambulance?.driverRating || 4.9}
                </span>
              </div>
              <div className="text-[10.5px] text-slate-500 font-mono truncate">
                {ambulance?.id} · {ambulance?.vehiclePlate}
              </div>
              <div className="text-[10.5px] font-semibold text-[#059669] truncate">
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
            className="w-9 h-9 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 text-slate-700 flex items-center justify-center transition shrink-0"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>

        {/* Clean 3-Step Visual Progress Bar */}
        <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="flex items-center justify-between text-[10.5px] mb-2">
            <span className="font-bold text-slate-900">{t.dispatchStatusLabel}</span>
            <span className="font-semibold text-[#059669]">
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
                    s.active ? 'bg-[#10B981]' : 'bg-slate-200'
                  }`}
                />
                <div
                  className={`text-[10px] font-bold truncate ${
                    s.active ? 'text-[#059669]' : 'text-slate-400'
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
          className="w-full p-2.5 rounded-xl border border-[#E2E8F0] hover:border-[#10B981] bg-white flex items-center justify-between text-left transition"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="w-4 h-4 text-[#059669] shrink-0" />
            <div className="min-w-0">
              <div className="text-[12px] font-bold text-slate-900 truncate">
                {hospital?.name || t.hospitalBedsBtn} · {dispatch.reservedBedCode}
              </div>
              <div className="text-[10.5px] text-slate-500 tabular-nums truncate">
                {t.icuLabel}: {hospital?.icuBedsAvailable ?? 0} · {t.generalLabel}: {hospital?.generalBedsAvailable ?? 0} ·{' '}
                {translateInsurance(language, hospital?.insuranceAccepted || 'Cashless')}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        {/* Primary Action */}
        <a
          href={`tel:${ambulance?.driverPhone || '108'}`}
          className="w-full min-h-[44px] bg-[#10B981] hover:bg-[#059669] text-white font-bold text-[12.5px] rounded-xl flex items-center justify-center gap-2 transition"
        >
          <PhoneCall className="w-4 h-4" />
          {t.callAmbulanceDriver}
        </a>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={handleShare}
            className="py-2 px-1.5 rounded-lg border border-[#E2E8F0] text-[10px] font-bold text-slate-700 hover:bg-[#F8FAFC] flex items-center justify-center gap-1 truncate"
          >
            <Share2 className="w-3 h-3 shrink-0" />
            <span className="truncate">{t.shareEta}</span>
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            className="py-2 px-1.5 rounded-lg border border-[#E2E8F0] text-[10px] font-bold text-slate-700 hover:bg-[#F8FAFC] flex items-center justify-center gap-1 truncate"
          >
            <UserRound className="w-3 h-3 shrink-0" />
            <span className="truncate">{t.medInfo}</span>
          </button>
          <a
            href="tel:108"
            className="py-2 px-1.5 rounded-lg border border-red-200 bg-red-50 text-[10px] font-bold text-red-700 flex items-center justify-center gap-1 truncate"
          >
            <AlertTriangle className="w-3 h-3 shrink-0" />
            <span className="truncate">{t.sos108}</span>
          </a>
        </div>

        {dispatch.status === 'AT_HOSPITAL' || dispatch.status === 'COMPLETED' ? (
          <button
            type="button"
            onClick={onOpenPayment}
            className="w-full py-2.5 px-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[12px] font-extrabold text-[#059669] hover:bg-emerald-100/70 transition"
          >
            {t.hospitalReachedPayment}
          </button>
        ) : (
          <div className="w-full py-2 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-medium text-slate-500 text-center">
            {t.paymentUnlocksOnArrival}
          </div>
        )}
      </div>

      {/* Message EMT Drawer */}
      {chatOpen && (
        <div className="absolute inset-0 z-50 bg-black/40 flex flex-col justify-end">
          <div className="bg-white rounded-t-3xl p-4 h-[62%] flex flex-col">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#E2E8F0]">
              <div>
                <h3 className="text-[14px] font-bold text-slate-900">
                  {t.messageEmtTitle} · {ambulance?.driverName}
                </h3>
                <p className="text-[10.5px] text-slate-500">
                  {ambulance?.id} · {t.liveSyncSub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label={t.close}
                className="p-1.5 rounded-lg hover:bg-slate-100"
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
                        ? 'bg-[#10B981] text-white'
                        : 'bg-[#F1F5F9] text-slate-800'
                    }`}
                  >
                    <p>{m.text}</p>
                    <span className="block text-[9px] opacity-75 mt-0.5">{m.time}</span>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleChatSubmit} className="flex gap-2 pt-2 border-t border-[#E2E8F0]">
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder={t.chatPlaceholder}
                className="flex-1 px-3 py-2 rounded-xl border border-[#E2E8F0] text-[12.5px] focus:border-[#10B981] focus:outline-none"
              />
              <button
                type="submit"
                className="w-10 h-10 rounded-xl bg-[#10B981] text-white flex items-center justify-center shrink-0"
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
