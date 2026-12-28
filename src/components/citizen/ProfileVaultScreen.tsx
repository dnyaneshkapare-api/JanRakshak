import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  CheckCircle2,
  FileText,
  QrCode,
  Receipt,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { CitizenProfile, Language, PatientDocument } from '../../shared/types';
import { I18N, translateDocStatus } from '../../shared/i18n';
import { AppHeader } from '../AppHeader';
import { ImageWithFallback } from '../ImageWithFallback';

interface ProfileVaultScreenProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  profile: CitizenProfile;
  onBack: () => void;
  onSaveProfile: (updated: Partial<CitizenProfile>) => Promise<void>;
  onOpenPayments?: () => void;
}

export const ProfileVaultScreen: React.FC<ProfileVaultScreenProps> = ({
  language,
  onLanguageChange,
  profile,
  onBack,
  onSaveProfile,
  onOpenPayments,
}) => {
  const t = I18N[language];
  const [localProfile, setLocalProfile] = useState(profile);
  const [qrOpen, setQrOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<PatientDocument | null>(null);
  const [savedMsg, setSavedMsg] = useState('');

  const handleUploadDoc = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setSavedMsg(t.fileLimitMsg);
      return;
    }
    const newDoc: PatientDocument = {
      id: `doc-${Date.now()}`,
      type: 'custom',
      title: file.name.replace(/\.[^.]+$/, ''),
      subtitle: `PDF/JPG · ${(file.size / 1024).toFixed(0)} KB`,
      badgeText: translateDocStatus(language, 'PENDING'),
      referenceMasked: 'DOC-UPLOADED',
      status: 'PENDING',
      updatedAt: new Date().toISOString(),
    };
    setLocalProfile((prev) => ({
      ...prev,
      documents: [...prev.documents, newDoc],
    }));
  };

  const handleSave = async () => {
    await onSaveProfile(localProfile);
    setSavedMsg(t.vaultSavedMsg);
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const identityDocs = localProfile.documents.filter((d) => d.type === 'aadhaar' || d.type === 'pmjay');
  const medicalDocs = localProfile.documents.filter((d) => d.type !== 'aadhaar' && d.type !== 'pmjay');

  return (
    <div className="flex flex-col flex-1 bg-page overflow-hidden relative transition-colors">
      <AppHeader
        title={t.healthVault}
        subtitle={t.healthVaultSub}
        onBack={onBack}
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {savedMsg && (
          <div className="p-2.5 rounded-xl bg-banner border border-banner-border text-[12px] font-semibold text-banner-text text-center">
            {savedMsg}
          </div>
        )}

        {/* User Summary Card */}
        <div className="bg-surface border border-subtle rounded-2xl p-4 flex items-center gap-3">
          <ImageWithFallback
            src={localProfile.avatar}
            alt={localProfile.fullName}
            fallbackText={localProfile.fullName}
            className="w-14 h-14 rounded-full object-cover border-2 border-active shrink-0"
          />
          <div className="min-w-0 flex-1 space-y-0.5">
            <h2 className="text-[15px] font-extrabold text-primary truncate">
              {localProfile.fullName}
            </h2>
            <div className="text-[11px] font-semibold text-active-text flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {t.verifiedCitizen} · {localProfile.janRakshakId}
              </span>
            </div>
            <div className="text-[11px] text-secondary pt-0.5">
              {t.bloodGroupLabel}: <strong className="text-cta">{localProfile.bloodGroup}</strong> · {t.ageLabel} {localProfile.age}
            </div>
            <div className="text-[10.5px] text-muted truncate">
              {t.iceLabel}: {localProfile.emergencyContactName} ({localProfile.emergencyContactPhone})
            </div>
          </div>
        </div>

        {/* Auto-Synced QR Banner */}
        <div className="bg-banner border border-banner-border rounded-2xl p-3 flex items-center justify-between gap-2">
          <div className="flex items-start gap-2 text-[11px] text-banner-text">
            <QrCode className="w-5 h-5 text-active-text shrink-0 mt-0.5" />
            <span>{t.qrBannerText}</span>
          </div>
          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="px-2.5 py-1.5 rounded-lg bg-active hover:opacity-90 text-white text-[11px] font-bold whitespace-nowrap shrink-0"
          >
            {t.viewQrCard}
          </button>
        </div>

        {onOpenPayments && (
          <button
            type="button"
            onClick={onOpenPayments}
            className="w-full bg-surface border border-subtle hover:border-active rounded-xl p-3 flex items-center justify-between transition"
          >
            <span className="flex items-center gap-2 text-[12.5px] font-bold text-primary">
              <Receipt className="w-4 h-4 text-active-text" />
              {t.paymentHistoryTitle}
            </span>
            <span className="text-[11px] font-semibold text-active-text">
              {t.filterPending} / {t.filterPaid} →
            </span>
          </button>
        )}

        {/* Section 1: Identity Documents */}
        <div>
          <h3 className="text-[12px] font-bold text-secondary mb-2">
            {t.identityDocsHeading}
          </h3>
          <div className="space-y-2">
            {identityDocs.map((doc) => (
              <div
                key={doc.id}
                className="bg-surface border border-subtle rounded-xl p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-primary truncate">{doc.title}</div>
                  <div className="text-[10.5px] text-muted font-mono">{doc.referenceMasked}</div>
                  <div className="text-[10.5px] font-semibold text-active-text mt-0.5">
                    {translateDocStatus(language, doc.status)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(doc)}
                  className="px-3 py-1.5 rounded-lg border border-subtle bg-surface-muted text-[11px] font-bold text-secondary shrink-0"
                >
                  {t.viewDocBtn}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Insurance & Medical Records */}
        <div>
          <h3 className="text-[12px] font-bold text-secondary mb-2">
            {t.medicalDocsHeading}
          </h3>
          <div className="space-y-2">
            {medicalDocs.map((doc) => (
              <div
                key={doc.id}
                className="bg-surface border border-subtle rounded-xl p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-primary truncate">{doc.title}</div>
                  <div className="text-[10.5px] text-muted truncate">{doc.subtitle}</div>
                  <div className="text-[10.5px] font-semibold text-active-text mt-0.5">
                    {translateDocStatus(language, doc.status)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(doc)}
                  className="px-3 py-1.5 rounded-lg border border-subtle bg-surface-muted text-[11px] font-bold text-secondary shrink-0"
                >
                  {t.viewDocBtn}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Document Uploader */}
        <label className="flex items-center justify-center gap-2 p-3.5 rounded-xl border border-dashed border-strong bg-surface hover:border-active text-[11.5px] font-semibold text-active-text cursor-pointer transition text-center">
          <Upload className="w-4 h-4 shrink-0" />
          <span>{t.addNewDocPrompt}</span>
          <input
            type="file"
            accept=".pdf,image/jpeg,image/png"
            onChange={handleUploadDoc}
            className="sr-only"
          />
        </label>
      </div>

      {/* Sticky bottom CTA */}
      <div className="sticky bottom-0 p-3.5 bg-surface border-t border-subtle">
        <button
          type="button"
          onClick={handleSave}
          className="w-full min-h-[46px] bg-cta hover:bg-cta-hover text-white font-bold text-[13px] rounded-xl transition"
        >
          {t.updateProfile}
        </button>
      </div>

      {/* QR Card Modal */}
      {qrOpen && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="bg-surface border border-subtle rounded-3xl p-5 w-full max-w-[320px] text-center shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[12px] font-extrabold text-active-text">{t.emergencyIdTitle}</span>
              <button
                type="button"
                aria-label={t.close}
                onClick={() => setQrOpen(false)}
                className="p-1 rounded-lg hover:bg-surface-muted text-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-white border border-subtle rounded-2xl inline-block">
              <QRCodeSVG
                value={`JANRAKSHAK:${localProfile.janRakshakId}|BLOOD:${localProfile.bloodGroup}|ICE:${localProfile.emergencyContactPhone}`}
                size={156}
              />
            </div>
            <div className="mt-3 text-[15px] font-extrabold text-primary">{localProfile.fullName}</div>
            <div className="text-[11px] font-mono text-secondary">{localProfile.janRakshakId}</div>
            <div className="mt-2 p-2 rounded-lg bg-banner border border-banner-border text-[11px] font-semibold text-banner-text">
              {t.bloodGroupLabel}: {localProfile.bloodGroup} · {localProfile.chronicConditions}
            </div>
          </div>
        </div>
      )}

      {/* Doc Preview Modal */}
      {previewDoc && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="bg-surface border border-subtle rounded-2xl p-4 w-full max-w-[320px] shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-subtle">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-active-text shrink-0" />
                <span className="text-[13px] font-bold text-primary truncate">{previewDoc.title}</span>
              </div>
              <button type="button" aria-label={t.close} onClick={() => setPreviewDoc(null)} className="text-secondary">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-4 space-y-2 text-[12px] text-secondary">
              <div className="p-3 rounded-xl bg-banner border border-banner-border flex items-center gap-2 font-semibold text-banner-text">
                <ShieldCheck className="w-4 h-4 text-active-text shrink-0" />
                {translateDocStatus(language, previewDoc.status)}
              </div>
              <p>
                <strong className="text-primary">{t.maskedRefLabel}:</strong>{' '}
                <span className="font-mono">{previewDoc.referenceMasked}</span>
              </p>
              <p>
                <strong className="text-primary">{t.detailsLabel}:</strong> {previewDoc.subtitle}
              </p>
              {previewDoc.coverAmount && (
                <p>
                  <strong className="text-primary">{t.coverAmountLabel}:</strong> {previewDoc.coverAmount}
                </p>
              )}
              <p>
                <strong className="text-primary">{t.hospitalStatusLabel}:</strong> {translateDocStatus(language, previewDoc.status)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPreviewDoc(null)}
              className="w-full py-2.5 rounded-xl bg-active text-white font-bold text-[12.5px]"
            >
              {t.closePreview}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
