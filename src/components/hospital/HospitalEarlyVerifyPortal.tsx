import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Droplets,
  FileText,
  IndianRupee,
  Minus,
  PhoneCall,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ActiveDispatch,
  AmbulanceUnit,
  DocVerificationStatus,
  HospitalFacility,
  InsuranceMode,
  Language,
  PatientDocument,
} from '../../shared/types';
import {
  I18N,
  translateDocStatus,
  translateInsurance,
  translatePriorityLabel,
  translateStatus,
  translateVehicleType,
} from '../../shared/i18n';
import { AppHeader } from '../AppHeader';

interface HospitalEarlyVerifyPortalProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  hospital?: HospitalFacility;
  dispatch?: ActiveDispatch;
  ambulance?: AmbulanceUnit;
  onBack: () => void;
  onUpdateDoc: (
    dispatchId: string,
    payload: { docId?: string; status?: DocVerificationStatus; note?: string; preApproveAdmission?: boolean }
  ) => Promise<void>;
  onUpdateBeds: (
    hospitalId: string,
    payload: { deltaIcu?: number; deltaGeneral?: number; insuranceAccepted?: InsuranceMode }
  ) => Promise<void>;
  onPayDriver: (dispatchId: string, method?: string) => Promise<void>;
}

export const HospitalEarlyVerifyPortal: React.FC<HospitalEarlyVerifyPortalProps> = ({
  language,
  onLanguageChange,
  hospital,
  dispatch,
  ambulance,
  onBack,
  onUpdateDoc,
  onUpdateBeds,
  onPayDriver,
}) => {
  const t = I18N[language];
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<PatientDocument | null>(null);

  const docs = dispatch?.earlyVerificationDocs || [];
  const verifiedCount = docs.filter((d) => d.status !== 'PENDING' && d.status !== 'FLAGGED').length;

  const handleAction = async (docId: string, status: DocVerificationStatus) => {
    if (!dispatch) return;
    setBusyId(docId);
    try {
      await onUpdateDoc(dispatch.id, { docId, status });
    } finally {
      setBusyId(null);
    }
  };

  const handlePreApproveAll = async () => {
    if (!dispatch) return;
    setBusyId('all');
    try {
      await onUpdateDoc(dispatch.id, { preApproveAdmission: true });
    } finally {
      setBusyId(null);
    }
  };

  const statusPillClass = (status: DocVerificationStatus) => {
    if (status === 'PENDING') return 'bg-amber-50 text-amber-800 border border-amber-200';
    if (status === 'FLAGGED') return 'bg-red-50 text-red-700 border border-red-200';
    return 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]';
  };

  const handlePayDriver = async () => {
    if (!dispatch) return;
    setBusyId('payout');
    try {
      await onPayDriver(dispatch.id, 'Hospital NEFT');
    } finally {
      setBusyId(null);
    }
  };

  const vehicleType = dispatch?.fare.vehicleType || ambulance?.vehicleType || 'Small Van';
  const perKmRate = dispatch?.fare.perKmRate ?? (vehicleType === 'Large Van' ? 18 : 12);
  const hospitalBasePayout = dispatch?.fare.hospitalBasePayout ?? 300;
  const extraCharge = dispatch?.fare.extraDistanceCharge ?? 0;
  const totalDriverPayout = dispatch?.fare.totalDriverPayout ?? (hospitalBasePayout + extraCharge);
  const driverPayoutPaid = dispatch?.hospitalPayoutStatus === 'PAID';

  return (
    <div className="flex flex-col flex-1 bg-[#F8FAFC] overflow-hidden relative">
      <AppHeader
        title={t.admissionsDesk}
        subtitle={`${hospital?.name || 'Ruby Hall Clinic'} · ${t.emergencyWardSub}`}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3">
        {/* Staff & Live Sync Bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[10.5px] font-bold text-[#059669]">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            {t.realTimeSync}
          </div>
          <span className="text-[10.5px] font-medium text-slate-500 text-right truncate">
            {t.admissionsOfficer}
          </span>
        </div>

        {/* Live Bed & Insurance Control (Moved from Admin to Hospital Panel) */}
        {hospital && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[13px] font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#059669] shrink-0" />
                  {t.manageBedsTitle}
                </h2>
                <p className="text-[10.5px] text-slate-500 mt-0.5">{t.manageBedsSub}</p>
              </div>
              <span className="text-[10px] font-semibold text-slate-500 shrink-0">
                {t.softLockedLabel}: {hospital.softLockedIcu}/{hospital.softLockedGeneral}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-1">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-bold text-slate-800 truncate">
                    {t.icuBedsLabel}
                  </div>
                  <div className="text-[9.5px] text-slate-500 tabular-nums">
                    {t.capacityLabel}: {hospital.icuBedsTotal}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Decrease ICU beds"
                    onClick={() => onUpdateBeds(hospital.id, { deltaIcu: -1 })}
                    className="w-6 h-6 rounded-md bg-white border border-[#E2E8F0] flex items-center justify-center hover:bg-slate-100"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span
                    className={`w-6 text-center text-[13px] font-mono font-extrabold tabular-nums ${
                      hospital.icuBedsAvailable === 0 ? 'text-red-600' : 'text-[#059669]'
                    }`}
                  >
                    {hospital.icuBedsAvailable}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase ICU beds"
                    onClick={() => onUpdateBeds(hospital.id, { deltaIcu: 1 })}
                    className="w-6 h-6 rounded-md bg-white border border-[#E2E8F0] flex items-center justify-center hover:bg-slate-100"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-1">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-bold text-slate-800 truncate">
                    {t.generalBedsLabel}
                  </div>
                  <div className="text-[9.5px] text-slate-500 tabular-nums">
                    {t.capacityLabel}: {hospital.generalBedsTotal}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Decrease General beds"
                    onClick={() => onUpdateBeds(hospital.id, { deltaGeneral: -1 })}
                    className="w-6 h-6 rounded-md bg-white border border-[#E2E8F0] flex items-center justify-center hover:bg-slate-100"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-[13px] font-mono font-extrabold text-slate-900 tabular-nums">
                    {hospital.generalBedsAvailable}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase General beds"
                    onClick={() => onUpdateBeds(hospital.id, { deltaGeneral: 1 })}
                    className="w-6 h-6 rounded-md bg-white border border-[#E2E8F0] flex items-center justify-center hover:bg-slate-100"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['Cashless', 'TPA', 'Self-Pay'] as InsuranceMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateBeds(hospital.id, { insuranceAccepted: mode })}
                  className={`py-1.5 px-1 rounded-lg text-[10px] font-bold border transition truncate ${
                    hospital.insuranceAccepted === mode
                      ? mode === 'Self-Pay'
                        ? 'bg-red-50 border-red-300 text-red-700'
                        : 'bg-[#ECFDF5] border-[#10B981] text-[#065F46]'
                      : 'bg-white border-[#E2E8F0] text-slate-600'
                  }`}
                >
                  {translateInsurance(language, mode)}
                </button>
              ))}
            </div>
          </div>
        )}

        {dispatch ? (
          <>
            {/* Incoming Patient Alert Card */}
            <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5">
              <div className="flex items-center gap-1.5 text-[12px] font-extrabold text-red-700">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                {t.incomingPatientLabel} · {t.etaMinsLabel} {dispatch.leg1EtaMinutes + dispatch.leg2EtaMinutes} {t.min}
              </div>
              <div className="mt-1.5 text-[12.5px] font-bold text-slate-900">
                {dispatch.patientName} ({dispatch.patientGender}, {dispatch.patientAge}) · {dispatch.priority.level}{' '}
                {translatePriorityLabel(language, dispatch.priority.label)}
              </div>
              <div className="text-[11.5px] text-slate-700 mt-0.5">
                {dispatch.reservedBedCode} ({t.reservedViaApp})
              </div>
              <div className="text-[11px] text-slate-700 mt-0.5 font-mono tabular-nums truncate">
                {dispatch.primaryAmbulanceId} ({translateVehicleType(language, vehicleType)}) · {dispatch.leg1DistanceKm} {t.km} {t.awayLabel} ·{' '}
                {translateStatus(language, dispatch.status)}
              </div>
              <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-white/85 border border-red-200 text-[11px] font-semibold text-slate-800 flex items-center justify-between gap-2">
                <span className="truncate">
                  {t.driverPayoutShort}: ₹{hospitalBasePayout} + ₹{perKmRate}/{t.km}
                </span>
                <span className="font-mono font-bold text-[#059669] tabular-nums shrink-0">
                  ₹{totalDriverPayout}
                </span>
              </div>
            </div>

            {/* Hospital -> Driver Payable Settlement Card */}
            <div className="bg-white border border-[#A7F3D0] rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[12.5px] font-extrabold text-slate-900 flex items-center gap-1.5">
                  <IndianRupee className="w-4 h-4 text-[#059669] shrink-0" />
                  {t.hospitalDriverPayoutTitle}
                </div>
                <span
                  className={`px-2 py-0.5 rounded-md border text-[9.5px] font-extrabold uppercase shrink-0 ${
                    driverPayoutPaid
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  {driverPayoutPaid ? t.driverPaidBadge : t.payoutPendingBadge}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-1 text-[11.5px]">
                <div className="flex justify-between text-[#047857]">
                  <span>{t.vehicleTypeShort}</span>
                  <span className="font-bold text-[#065F46]">
                    {translateVehicleType(language, vehicleType)}
                  </span>
                </div>
                <div className="flex justify-between text-[#047857]">
                  <span>{t.first10KmHospitalPays}</span>
                  <span className="font-mono font-semibold tabular-nums">
                    ₹{hospitalBasePayout.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-[#047857]">
                  <span>
                    {t.after10KmCharge} ({dispatch.fare.extraDistanceKm.toFixed(1)} {t.km} @ ₹{perKmRate}/{t.km})
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    ₹{extraCharge.toFixed(2)}
                  </span>
                </div>
                <div className="pt-1 border-t border-[#A7F3D0] flex justify-between font-extrabold text-[#065F46]">
                  <span>{t.totalDriverPayoutLabel}</span>
                  <span className="font-mono tabular-nums">
                    ₹{totalDriverPayout.toFixed(2)}
                  </span>
                </div>
              </div>

              {driverPayoutPaid ? (
                <div className="text-[11px] font-semibold text-[#059669] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  {t.driverPaidBadge} ({dispatch.hospitalPayoutMethod || 'Hospital NEFT'})
                </div>
              ) : (
                <button
                  type="button"
                  disabled={busyId === 'payout'}
                  onClick={handlePayDriver}
                  className="w-full py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] disabled:opacity-60 text-white text-[12px] font-extrabold transition"
                >
                  {busyId === 'payout'
                    ? t.completingTrip
                    : `${t.payDriverBtn} (₹${totalDriverPayout.toFixed(0)}) →`}
                </button>
              )}
            </div>

            {/* Section Heading */}
            <div>
              <h2 className="text-[13.5px] font-extrabold text-slate-900">
                {t.earlyVerification}
              </h2>
              <p className="text-[11px] text-slate-500">
                {t.earlyVerificationSub}
              </p>
            </div>

            {/* Document Verification Cards */}
            <div className="space-y-2.5">
              {docs.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white border border-[#E2E8F0] rounded-2xl p-3 space-y-2"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] flex items-center justify-center shrink-0">
                      {doc.type === 'chronic' ? (
                        <Droplets className="w-4.5 h-4.5 text-red-600" />
                      ) : doc.type === 'insurance' ? (
                        <ShieldCheck className="w-4.5 h-4.5 text-[#059669]" />
                      ) : (
                        <FileText className="w-4.5 h-4.5 text-[#059669]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px] font-extrabold text-slate-900 leading-tight">
                        {doc.title}
                      </div>
                      <div className="text-[10.5px] text-slate-500 mt-0.5 truncate">
                        {doc.type === 'aadhaar' ? `${t.maskedRefLabel}: ${doc.referenceMasked}` : doc.subtitle}
                      </div>
                      <span className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-[9.5px] font-bold ${statusPillClass(doc.status)}`}>
                        {translateDocStatus(language, doc.status)}
                      </span>
                    </div>
                  </div>

                  {doc.type === 'aadhaar' && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={busyId === doc.id}
                        onClick={() => handleAction(doc.id, 'VERIFIED')}
                        className="py-1.5 rounded-lg border border-[#10B981] text-[#059669] bg-white hover:bg-[#ECFDF5] text-[11px] font-bold flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        {t.approveIdentity}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === doc.id}
                        onClick={() => handleAction(doc.id, 'FLAGGED')}
                        className="py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-red-50 hover:text-red-700 text-[11px] font-bold text-slate-700"
                      >
                        {t.flagQuery}
                      </button>
                    </div>
                  )}

                  {doc.type === 'pmjay' && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={busyId === doc.id}
                        onClick={() => handleAction(doc.id, 'PRE_AUTHORIZED')}
                        className="py-1.5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-white text-[11px] font-bold"
                      >
                        {t.preAuthorizeCashless}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-slate-700"
                      >
                        {t.viewDetails}
                      </button>
                    </div>
                  )}

                  {doc.type === 'insurance' && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={busyId === doc.id}
                        onClick={() => handleAction(doc.id, 'PRE_AUTHORIZED')}
                        className="py-1.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-[11px] font-bold"
                      >
                        {t.preApproveCashless}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-slate-700"
                      >
                        {t.viewPolicyPdf}
                      </button>
                    </div>
                  )}

                  {(doc.type === 'chronic' || doc.type === 'medical' || doc.type === 'custom') && (
                    <button
                      type="button"
                      disabled={busyId === doc.id}
                      onClick={() => handleAction(doc.id, 'ACKNOWLEDGED')}
                      className="w-full py-1.5 rounded-lg border border-[#10B981] text-[#059669] bg-white hover:bg-[#ECFDF5] text-[11px] font-bold"
                    >
                      {doc.status === 'ACKNOWLEDGED' ? t.acknowledged : t.acknowledge}
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Bed Readiness Check Card */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3">
              <div className="text-[12.5px] font-extrabold text-slate-900">
                {t.bedReadinessTitle} · {dispatch.reservedBedCode}
              </div>
              <p className="text-[11px] text-slate-600 mt-1 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                {t.bedReadinessCheck} {verifiedCount}/{docs.length}
              </p>
            </div>
          </>
        ) : (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center space-y-2 mt-4">
            <CheckCircle2 className="w-9 h-9 text-[#10B981] mx-auto" />
            <h3 className="text-[15px] font-extrabold text-slate-900">{t.queueClearTitle}</h3>
            <p className="text-[12px] text-slate-500">{t.queueClearSub}</p>
          </div>
        )}
      </div>

      {/* Bottom Sticky Fast-Track CTAs */}
      {dispatch && (
        <div className="sticky bottom-0 p-3.5 bg-white border-t border-[#E2E8F0] space-y-2">
          <button
            type="button"
            disabled={busyId === 'all' || dispatch.admissionPreApproved}
            onClick={handlePreApproveAll}
            className="w-full min-h-[46px] bg-[#10B981] hover:bg-[#059669] disabled:bg-[#059669] text-white font-extrabold text-[12px] rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {dispatch.admissionPreApproved
                ? `${t.admissionPreApproved} · ${dispatch.reservedBedCode}`
                : t.preApproveAdmission}
            </span>
          </button>
          <a
            href={`tel:${ambulance?.driverPhone || '108'}`}
            className="w-full py-2.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[12px] font-bold text-slate-800 flex items-center justify-center gap-1.5"
          >
            <PhoneCall className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t.contactIncomingEmt} ({dispatch.primaryAmbulanceId})
            </span>
          </a>
        </div>
      )}

      {/* Doc preview modal */}
      {previewDoc && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-4 w-full max-w-[310px] shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
              <h3 className="text-[13px] font-bold text-slate-900 truncate">{previewDoc.title}</h3>
              <button type="button" aria-label={t.close} onClick={() => setPreviewDoc(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-3 text-[12px] text-slate-700 space-y-1.5">
              <p>
                <strong>{t.maskedRefLabel}:</strong>{' '}
                <span className="font-mono">{previewDoc.referenceMasked}</span>
              </p>
              <p>
                <strong>{t.detailsLabel}:</strong> {previewDoc.subtitle}
              </p>
              {previewDoc.coverAmount && (
                <p>
                  <strong>{t.coverAmountLabel}:</strong> {previewDoc.coverAmount}
                </p>
              )}
              <p>
                <strong>{t.hospitalStatusLabel}:</strong> {translateDocStatus(language, previewDoc.status)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPreviewDoc(null)}
              className="w-full py-2 rounded-xl bg-[#10B981] text-white font-bold text-[12px]"
            >
              {t.closePreview}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
