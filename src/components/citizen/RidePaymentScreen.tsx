import React, { useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  Clock,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import {
  ActiveDispatch,
  AmbulanceUnit,
  HospitalFacility,
  Language,
  PaymentMethod,
} from '../../shared/types';
import {
  I18N,
  translateCareTier,
  translateOwnership,
  translateVehicleType,
} from '../../shared/i18n';
import { AppHeader } from '../AppHeader';
import { ImageWithFallback } from '../ImageWithFallback';
import { PuneFallbackMap } from '../../maps/PuneFallbackMap';

const AMBULANCE_PHOTO_URL = '/src/assets/images/ambulance_vehicle_side_1797749137959.jpg';

interface RidePaymentScreenProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  dispatch: ActiveDispatch;
  ambulance?: AmbulanceUnit;
  hospital?: HospitalFacility;
  onBack: () => void;
  onComplete: (method?: PaymentMethod) => Promise<void>;
}

export const RidePaymentScreen: React.FC<RidePaymentScreenProps> = ({
  language,
  onLanguageChange,
  dispatch,
  ambulance,
  hospital,
  onBack,
  onComplete,
}) => {
  const t = I18N[language];
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [submitting, setSubmitting] = useState(false);

  const isFree = dispatch.fare.isFree;
  const isArrived = dispatch.status === 'AT_HOSPITAL' || dispatch.status === 'COMPLETED';
  const isPaid = dispatch.paymentStatus === 'PAID';
  const vehicleType = dispatch.fare.vehicleType || ambulance?.vehicleType || 'Small Van';
  const perKmRate = dispatch.fare.perKmRate ?? (vehicleType === 'Large Van' ? 18 : 12);
  const hospitalBasePayout = dispatch.fare.hospitalBasePayout ?? 300;
  const extraCharge = dispatch.fare.extraDistanceCharge ?? (isFree ? 0 : dispatch.fare.distanceFare);
  const totalDriverPayout = dispatch.fare.totalDriverPayout ?? (hospitalBasePayout + extraCharge);

  const handlePay = async () => {
    setSubmitting(true);
    try {
      await onComplete(isFree ? undefined : method);
    } finally {
      setSubmitting(false);
    }
  };

  const paymentOptions: Array<{
    id: PaymentMethod;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'UPI',
      title: t.payUpiTitle,
      subtitle: t.payUpiSub,
      icon: <Smartphone className="w-4 h-4 text-active-text" />,
    },
    {
      id: 'CASH',
      title: t.payCashTitle,
      subtitle: t.payCashSub,
      icon: <Banknote className="w-4 h-4 text-active-text" />,
    },
    {
      id: 'CARD',
      title: t.payCardTitle,
      subtitle: t.payCardSub,
      icon: <CreditCard className="w-4 h-4 text-secondary" />,
    },
    {
      id: 'WALLET_INSURANCE',
      title: t.payWalletTitle,
      subtitle: t.payWalletSub,
      icon: <Wallet className="w-4 h-4 text-secondary" />,
    },
  ];

  return (
    <div className="flex flex-col flex-1 bg-page overflow-hidden transition-colors">
      <AppHeader
        title={t.rideSummary}
        subtitle={`${t.emergencyResponseTrip} #${dispatch.tripCode}`}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {/* Arrival Gate or Status Banner */}
        {!isArrived ? (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300/60 flex items-start gap-2.5">
            <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-[13px] font-extrabold text-amber-900">
                {t.paymentLockedTitle}
              </div>
              <p className="text-[11px] text-amber-800 mt-0.5">{t.paymentLockedSub}</p>
            </div>
          </div>
        ) : isPaid ? (
          <div className="p-3.5 rounded-2xl bg-banner border border-banner-border flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-active-text shrink-0 mt-0.5" />
            <div>
              <div className="text-[13px] font-extrabold text-banner-text">
                {t.paidBadge} · {translateOwnership(language, dispatch.fare.ownership)}
              </div>
              <p className="text-[11px] text-secondary mt-0.5">
                {dispatch.paymentMethod ? `${dispatch.paymentMethod} · ` : ''}
                {t.fareFooterNote}
              </p>
            </div>
          </div>
        ) : isFree ? (
          <div className="p-3.5 rounded-2xl bg-banner border border-banner-border flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-active-text shrink-0 mt-0.5" />
            <div>
              <div className="text-[13px] font-extrabold text-banner-text">
                {translateOwnership(language, dispatch.fare.ownership)} · {t.freeRideBannerTitle}
              </div>
              <p className="text-[11px] text-secondary mt-0.5">{t.freeRideBannerSub}</p>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-banner border border-banner-border flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-active-text shrink-0 mt-0.5" />
            <div>
              <div className="text-[13px] font-extrabold text-banner-text">
                {translateOwnership(language, dispatch.fare.ownership)} · {t.privateRideBannerTitle}
              </div>
              <p className="text-[11px] text-secondary mt-0.5">{t.privateRideBannerSub}</p>
            </div>
          </div>
        )}

        {/* Trip Card */}
        <div className="bg-surface border border-subtle rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-subtle shrink-0">
              <div className="absolute inset-0">
                <PuneFallbackMap
                  ambulances={ambulance ? [ambulance] : []}
                  hospitals={hospital ? [hospital] : []}
                  pickupLocation={dispatch.pickupLocation}
                  leg1Path={dispatch.leg1Path}
                  leg2Path={dispatch.leg2Path}
                  compact
                />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-extrabold text-primary truncate">
                {dispatch.pickupAddress.split(',')[0]} → {hospital?.shortName || t.hospitalBedsBtn}
              </div>
              <div className="text-[11px] text-muted tabular-nums mt-0.5">
                {dispatch.fare.distanceKm} {t.km} · {dispatch.fare.durationMins} {t.min}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-subtle flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11.5px] font-bold text-primary truncate">
                {ambulance?.vehiclePlate || 'MH-12-AB-1234'} · {translateVehicleType(language, vehicleType)}
              </div>
              <div className="text-[11px] text-secondary truncate">
                {ambulance?.driverName || t.verifiedEmtDriver} · {translateCareTier(language, dispatch.fare.careTier)}
              </div>
              <div className="text-[10px] text-muted tabular-nums mt-0.5">
                {t.pickupLabel}: {dispatch.pickupTimestamp || '10:14 AM'} · {t.dropOffLabel}: {dispatch.dropoffTimestamp || '10:38 AM'}
              </div>
            </div>
            <ImageWithFallback
              src={AMBULANCE_PHOTO_URL}
              alt={translateVehicleType(language, vehicleType)}
              className="w-16 h-12 rounded-lg object-cover border border-subtle shrink-0"
            />
          </div>
        </div>

        {/* Clean Fare & Payout Receipt */}
        <div className="bg-surface border border-subtle rounded-2xl p-3.5 space-y-2 text-[12.5px]">
          <div className="flex justify-between text-secondary">
            <span>{t.vehicleTypeShort}</span>
            <span className="font-bold text-primary">
              {translateVehicleType(language, vehicleType)}
            </span>
          </div>

          {isFree ? (
            <>
              <div className="flex justify-between text-secondary">
                <span>{t.publicCoverageLabel}</span>
                <span className="font-mono tabular-nums">₹0.00</span>
              </div>
              <div className="p-2.5 rounded-xl bg-banner border border-banner-border space-y-1 text-[11.5px]">
                <div className="font-bold text-banner-text">{t.hospitalDriverPayoutTitle}</div>
                <div className="flex justify-between text-secondary">
                  <span>{t.first10KmHospitalPays}</span>
                  <span className="font-mono tabular-nums font-semibold">
                    ₹{hospitalBasePayout.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-secondary">
                  <span>
                    {t.after10KmCharge} ({dispatch.fare.extraDistanceKm.toFixed(1)} {t.km} @ ₹{perKmRate}/{t.km})
                  </span>
                  <span className="font-mono tabular-nums font-semibold">
                    ₹{extraCharge.toFixed(2)}
                  </span>
                </div>
                <div className="pt-1 border-t border-banner-border flex justify-between font-bold text-banner-text">
                  <span>{t.totalDriverPayoutLabel}</span>
                  <span className="font-mono tabular-nums">
                    ₹{totalDriverPayout.toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="pt-2 border-t border-subtle flex items-center justify-between">
                <span className="font-extrabold text-primary">{t.patientPayableLabel}</span>
                <span className="text-[18px] font-extrabold font-mono text-active-text tabular-nums">
                  ₹0.00
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between text-secondary">
                <span>{t.first10KmHospitalPays}</span>
                <span className="font-mono tabular-nums font-medium">
                  ₹{(dispatch.fare.hospitalBasePayout ?? dispatch.fare.baseFare).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-secondary">
                <span>
                  {t.after10KmCharge} ({dispatch.fare.extraDistanceKm.toFixed(1)} {t.km} @ ₹{perKmRate}/{t.km})
                </span>
                <span className="font-mono tabular-nums font-medium">
                  ₹{extraCharge.toFixed(2)}
                </span>
              </div>
              <div className="pt-2 border-t border-subtle flex items-center justify-between">
                <span className="font-extrabold text-primary">{t.totalAmountPayable}</span>
                <span className="text-[19px] font-extrabold font-mono text-active-text tabular-nums">
                  ₹{dispatch.fare.totalPayable.toFixed(2)}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Select Payment Method — Only after arrival and while unpaid, hidden for FREE ₹0 rides */}
        {isArrived && !isPaid && !isFree && (
          <div className="bg-surface border border-subtle rounded-2xl p-3.5">
            <h3 className="text-[13px] font-bold text-primary mb-2">
              {t.selectPaymentMethod}
            </h3>
            <div className="divide-y divide-subtle">
              {paymentOptions.map((opt) => (
                <label
                  key={opt.id}
                  className="flex items-center gap-3 py-2.5 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={method === opt.id}
                    onChange={() => setMethod(opt.id)}
                    className="w-4 h-4 accent-[#1D4ED8] shrink-0"
                  />
                  <span className="w-7 h-7 rounded-lg bg-banner border border-banner-border flex items-center justify-center shrink-0">
                    {opt.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-primary truncate">{opt.title}</div>
                    <div className="text-[10px] text-muted">{opt.subtitle}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Payment CTA */}
      <div className="sticky bottom-0 p-3.5 bg-surface border-t border-subtle">
        {!isArrived ? (
          <button
            type="button"
            onClick={onBack}
            className="w-full min-h-[46px] border border-subtle bg-surface-muted hover:bg-banner text-primary font-bold text-[13px] rounded-xl transition"
          >
            ← {t.back}
          </button>
        ) : isPaid ? (
          <button
            type="button"
            onClick={onBack}
            className="w-full min-h-[46px] bg-active hover:opacity-90 text-white font-bold text-[13px] rounded-xl transition"
          >
            {t.close}
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handlePay}
            className="w-full min-h-[48px] bg-cta hover:bg-cta-hover text-white font-extrabold text-[13.5px] rounded-xl transition"
          >
            {submitting
              ? t.completingTrip
              : isFree
              ? `${t.completeFreeTrip} →`
              : `${t.payAndComplete} (₹${dispatch.fare.totalPayable.toFixed(0)}) →`}
          </button>
        )}
        <p className="text-[9.5px] text-center text-muted mt-1.5">
          {t.fareFooterNote}
        </p>
      </div>
    </div>
  );
};
