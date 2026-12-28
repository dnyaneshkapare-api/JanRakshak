import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import {
  ActiveDispatch,
  AmbulanceUnit,
  HospitalFacility,
  Language,
} from '../../shared/types';
import {
  I18N,
  translateCareTier,
  translateOwnership,
  translateStatus,
  translateVehicleType,
  translateZone,
} from '../../shared/i18n';
import { AppHeader } from '../AppHeader';

interface PaymentHistoryScreenProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  dispatches: ActiveDispatch[];
  ambulances: AmbulanceUnit[];
  hospitals: HospitalFacility[];
  onBack: () => void;
  onSelectTripForPayment: (dispatchId: string) => void;
}

type HistoryFilter = 'ALL' | 'PENDING' | 'PAID';

export const PaymentHistoryScreen: React.FC<PaymentHistoryScreenProps> = ({
  language,
  onLanguageChange,
  dispatches,
  ambulances,
  hospitals,
  onBack,
  onSelectTripForPayment,
}) => {
  const t = I18N[language];
  const [filter, setFilter] = useState<HistoryFilter>('ALL');

  const sortedDispatches = useMemo(() => {
    const filtered = dispatches.filter((d) => {
      if (filter === 'PENDING') return d.paymentStatus === 'PENDING';
      if (filter === 'PAID') return d.paymentStatus === 'PAID';
      return true;
    });
    return [...filtered].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [dispatches, filter]);

  const counts = useMemo(
    () => ({
      all: dispatches.length,
      pending: dispatches.filter((d) => d.paymentStatus === 'PENDING').length,
      paid: dispatches.filter((d) => d.paymentStatus === 'PAID').length,
    }),
    [dispatches]
  );

  const filterTabs: Array<{ id: HistoryFilter; label: string; count: number }> = [
    { id: 'ALL', label: t.filterAll, count: counts.all },
    { id: 'PENDING', label: t.filterPending, count: counts.pending },
    { id: 'PAID', label: t.filterPaid, count: counts.paid },
  ];

  return (
    <div className="flex flex-col flex-1 bg-page overflow-hidden transition-colors">
      <AppHeader
        title={t.paymentHistoryTitle}
        subtitle={t.paymentHistorySub}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      {/* Filter Bar */}
      <div className="bg-surface border-b border-subtle px-4 py-2.5 flex items-center gap-2 shrink-0">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`flex-1 py-1.5 px-2 rounded-lg text-[11.5px] font-bold border transition flex items-center justify-center gap-1.5 ${
              filter === tab.id
                ? 'bg-banner border-active text-banner-text'
                : 'bg-surface-muted border-subtle text-secondary hover:bg-banner'
            }`}
          >
            <span className="truncate">{tab.label}</span>
            <span
              className={`font-mono text-[10px] px-1.5 py-0.2 rounded ${
                filter === tab.id ? 'bg-surface text-active-text' : 'bg-surface text-muted'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Trips List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {sortedDispatches.length === 0 ? (
          <div className="bg-surface border border-subtle rounded-2xl p-8 text-center space-y-2 mt-4">
            <Receipt className="w-8 h-8 text-muted mx-auto" />
            <p className="text-[12.5px] font-semibold text-secondary">{t.noTripsFound}</p>
          </div>
        ) : (
          sortedDispatches.map((d) => {
            const amb = ambulances.find((a) => a.id === d.primaryAmbulanceId);
            const hosp = hospitals.find((h) => h.id === d.hospitalId);
            const isPaid = d.paymentStatus === 'PAID';
            const hasArrived = d.status === 'AT_HOSPITAL' || d.status === 'COMPLETED';
            const vehicleType = d.fare.vehicleType || amb?.vehicleType || 'Small Van';
            const perKmRate = d.fare.perKmRate ?? (vehicleType === 'Large Van' ? 18 : 12);
            const stepIndex =
              d.status === 'AT_HOSPITAL' || d.status === 'COMPLETED'
                ? 2
                : d.status === 'PICKED_UP'
                ? 1
                : 0;

            return (
              <div
                key={d.id}
                className="bg-surface border border-subtle rounded-2xl p-3.5 space-y-2.5 shadow-2xs"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[12.5px] font-extrabold font-mono text-primary">
                        {d.tripCode}
                      </span>
                      <span className="text-[10.5px] font-semibold text-muted">
                        · {translateZone(language, d.zone || 'Pune City')}
                      </span>
                    </div>
                    <div className="text-[12px] font-bold text-primary truncate mt-0.5">
                      {d.pickupAddress.split(',')[0]} → {hosp?.shortName || t.hospitalBedsBtn}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold uppercase shrink-0 inline-flex items-center gap-1 ${
                      isPaid
                        ? 'bg-banner border-banner-border text-banner-text'
                        : 'bg-amber-50 border-amber-300/60 text-amber-800'
                    }`}
                  >
                    {isPaid ? (
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                    ) : (
                      <Clock className="w-3 h-3 shrink-0" />
                    )}
                    {isPaid ? t.paidBadge : t.pendingBadge}
                  </span>
                </div>

                {/* Vehicle & Pricing meta */}
                <div className="flex items-center justify-between text-[11px] text-secondary gap-2">
                  <span className="truncate">
                    {translateVehicleType(language, vehicleType)} ·{' '}
                    {translateCareTier(language, d.fare.careTier)} ·{' '}
                    {translateOwnership(language, d.fare.ownership)}
                  </span>
                  <span className="font-mono text-muted shrink-0 tabular-nums">
                    {d.fare.distanceKm} {t.km}
                  </span>
                </div>

                {/* 3-Step Trip Progress */}
                <div className="p-2 rounded-xl bg-surface-muted border border-subtle">
                  <div className="flex items-center justify-between text-[9.5px] mb-1.5">
                    <span className="font-bold text-secondary">{t.tripProgressLabel}</span>
                    <span className="font-semibold text-active-text">
                      {translateStatus(language, d.status)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-center">
                    {[
                      { label: t.stepPickup, active: stepIndex >= 0 },
                      { label: t.stepPickedUp, active: stepIndex >= 1 },
                      { label: t.stepHospital, active: stepIndex >= 2 },
                    ].map((step, idx) => (
                      <div key={idx} className="space-y-1">
                        <div
                          className={`h-1.5 rounded-full ${
                            step.active ? 'bg-active' : 'bg-subtle'
                          }`}
                        />
                        <div
                          className={`text-[9px] font-bold truncate ${
                            step.active ? 'text-active-text' : 'text-muted'
                          }`}
                        >
                          {step.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fare & Action row */}
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-subtle">
                  <div>
                    <div className="text-[10px] text-muted font-medium">
                      {d.fare.isFree
                        ? t.freeTag
                        : `₹${d.fare.hospitalBasePayout ?? 300} + ₹${perKmRate}/${t.km}`}
                    </div>
                    <div className="text-[15px] font-extrabold font-mono text-primary tabular-nums">
                      ₹{d.fare.totalPayable.toFixed(0)}
                    </div>
                  </div>

                  {isPaid ? (
                    <button
                      type="button"
                      onClick={() => onSelectTripForPayment(d.id)}
                      className="px-3 py-1.5 rounded-lg border border-subtle bg-surface-muted hover:bg-banner text-[11.5px] font-bold text-primary inline-flex items-center gap-1.5"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-active-text" />
                      {t.viewDetails}
                    </button>
                  ) : hasArrived ? (
                    <button
                      type="button"
                      onClick={() => onSelectTripForPayment(d.id)}
                      className="px-3.5 py-2 rounded-xl bg-cta hover:bg-cta-hover text-white text-[11.5px] font-extrabold inline-flex items-center gap-1.5 transition"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      {t.payNowBtn}
                    </button>
                  ) : (
                    <span className="text-[10px] font-semibold text-amber-600 text-right max-w-[155px] leading-tight">
                      {t.paymentUnlocksOnArrival}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
