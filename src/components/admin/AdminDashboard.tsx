import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ambulance,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Construction,
  Eye,
  Flame,
  LogOut,
  MapPin,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  ActiveDispatch,
  AppStateSnapshot,
  Language,
  LatLng,
  PuneZone,
} from '../../shared/types';
import {
  I18N,
  translateCareTier,
  translateCondition,
  translateInsurance,
  translateOwnership,
  translateStatus,
  translateVehicleType,
  translateZone,
} from '../../shared/i18n';
import { JanRakshakMap } from '../../maps/JanRakshakMap';
import { BrandMark } from '../BrandMark';
import { LanguageThemeControls } from '../LanguageThemeControls';

interface AdminDashboardProps {
  language: Language;
  onLanguageChange: (l: Language) => void;
  state: AppStateSnapshot;
  connected: boolean;
  quotaExceeded: boolean;
  onExit: () => void;
  onTriggerSim: (
    action: 'road-closure' | 'surge' | 'traffic-spike' | 'duty-refusal' | 'reset',
    body?: Record<string, unknown>
  ) => Promise<unknown>;
}

type AdminTab = 'map' | 'fleet' | 'beds' | 'simulation' | 'logs';

const REGION_CENTERS: Array<{ zone: PuneZone; center: LatLng }> = [
  { zone: 'Katraj', center: { lat: 18.4575, lng: 73.8588 } },
  { zone: 'Hadapsar', center: { lat: 18.5089, lng: 73.9259 } },
  { zone: 'Kothrud', center: { lat: 18.5074, lng: 73.8077 } },
  { zone: 'Pune City', center: { lat: 18.5204, lng: 73.8685 } },
  { zone: 'Shivajinagar', center: { lat: 18.5308, lng: 73.8475 } },
  { zone: 'Baner', center: { lat: 18.559, lng: 73.7868 } },
  { zone: 'Wakad', center: { lat: 18.5987, lng: 73.761 } },
  { zone: 'Viman Nagar', center: { lat: 18.5679, lng: 73.9143 } },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  language,
  onLanguageChange,
  state,
  connected,
  quotaExceeded,
  onExit,
  onTriggerSim,
}) => {
  const t = I18N[language];
  const [tab, setTab] = useState<AdminTab>('map');
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | PuneZone>('ALL');
  const [inspectedDispatchId, setInspectedDispatchId] = useState<string | null>(null);
  const [simNotice, setSimNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [simBusy, setSimBusy] = useState(false);

  const activeDispatches = state.dispatches.filter((d) => d.status !== 'COMPLETED');
  const filteredAmbulances =
    selectedRegion === 'ALL'
      ? state.ambulances
      : state.ambulances.filter((a) => a.zone === selectedRegion);
  const filteredHospitals =
    selectedRegion === 'ALL'
      ? state.hospitals
      : state.hospitals.filter((h) => h.zone === selectedRegion);
  const filteredDispatches =
    selectedRegion === 'ALL'
      ? activeDispatches
      : activeDispatches.filter((d) => d.zone === selectedRegion);
  const inspectedDispatch: ActiveDispatch | undefined = inspectedDispatchId
    ? state.dispatches.find((d) => d.id === inspectedDispatchId)
    : undefined;

  const availableCount = state.ambulances.filter((a) => a.status === 'AVAILABLE').length;
  const totalIcu = state.hospitals.reduce((acc, h) => acc + h.icuBedsAvailable, 0);

  const runSim = async (
    action: 'road-closure' | 'surge' | 'traffic-spike' | 'duty-refusal' | 'reset',
    label: string
  ) => {
    setSimBusy(true);
    setSimNotice(null);
    try {
      await onTriggerSim(action);
      setSimNotice({ type: 'ok', text: `${label} ${t.simExecutedSuffix}` });
    } catch (err) {
      setSimNotice({ type: 'err', text: err instanceof Error ? err.message : t.serverUnreachable });
    } finally {
      setSimBusy(false);
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'map', label: t.tabMap, icon: <MapPin className="w-4 h-4" /> },
    { id: 'fleet', label: t.tabFleet, icon: <Ambulance className="w-4 h-4" /> },
    { id: 'beds', label: t.tabBeds, icon: <Building2 className="w-4 h-4" /> },
    { id: 'simulation', label: t.tabSimulation, icon: <Flame className="w-4 h-4" /> },
    { id: 'logs', label: t.tabLogs, icon: <ClipboardList className="w-4 h-4" /> },
  ];

  const primaryDispatch = inspectedDispatch || filteredDispatches[0];
  const regionCenter =
    selectedRegion === 'ALL'
      ? primaryDispatch?.pickupLocation || { lat: 18.5245, lng: 73.8565 }
      : REGION_CENTERS.find((r) => r.zone === selectedRegion)?.center || { lat: 18.5245, lng: 73.8565 };

  return (
    <div className="min-h-screen w-full bg-page flex flex-col">
      {/* Single-Row Top Command Header */}
      <header className="sticky top-0 z-30 bg-surface border-b border-subtle px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 shrink-0 min-w-0">
          <BrandMark size={34} showRadar={false} />
          <div className="min-w-0">
            <h1 className="text-[15.5px] font-extrabold text-primary leading-tight whitespace-nowrap truncate">
              {t.adminCommandTitle}
            </h1>
            <p className="text-[11px] text-muted leading-tight whitespace-nowrap truncate">
              {t.adminCommandSub} · {connected ? t.liveSyncActive : t.reconnecting}
            </p>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-6 text-[12px] tabular-nums">
          <div>
            <span className="text-muted">{t.fleetReady}:</span>{' '}
            <strong className="font-mono text-active-text">
              {availableCount}/{state.ambulances.length}
            </strong>
          </div>
          <div>
            <span className="text-muted">{t.activeIncidents}:</span>{' '}
            <strong className="font-mono text-primary">{activeDispatches.length}</strong>
          </div>
          <div>
            <span className="text-muted">{t.openIcuBeds}:</span>{' '}
            <strong className="font-mono text-active-text">{totalIcu}</strong>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageThemeControls
            language={language}
            onLanguageChange={onLanguageChange}
          />
          <button
            type="button"
            onClick={onExit}
            className="px-3 py-1.5 rounded-lg border border-subtle bg-surface hover:bg-surface-muted text-[12px] font-semibold text-secondary flex items-center gap-1.5 whitespace-nowrap transition"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{t.switchRole}</span>
          </button>
        </div>
      </header>

      {/* 5-Tab Navigation Bar */}
      <nav className="bg-surface border-b border-subtle px-4 sm:px-6 flex items-center gap-1 overflow-x-auto">
        {tabs.map((tabItem) => (
          <button
            key={tabItem.id}
            type="button"
            onClick={() => setTab(tabItem.id)}
            className={`px-4 py-3 text-[12.5px] font-bold flex items-center gap-2 border-b-2 whitespace-nowrap shrink-0 transition ${
              tab === tabItem.id
                ? 'border-active text-active-text'
                : 'border-transparent text-secondary hover:text-primary'
            }`}
          >
            {tabItem.icon}
            {tabItem.label}
          </button>
        ))}
      </nav>

      {/* Tab Content */}
      <main className="flex-1 p-4 sm:p-5 max-w-[1600px] w-full mx-auto">
        {/* TAB 1: Live Map & Region-Wise Dispatch Monitoring */}
        {tab === 'map' && (
          <div className="space-y-3">
            {/* Region Filter Bar */}
            <div className="bg-surface border border-subtle rounded-2xl p-2.5 flex items-center gap-2 overflow-x-auto">
              <span className="text-[11px] font-bold text-muted uppercase tracking-wide px-1.5 shrink-0">
                {t.regionFilterLabel}:
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedRegion('ALL');
                  setInspectedDispatchId(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-[11.5px] font-bold border whitespace-nowrap shrink-0 transition ${
                  selectedRegion === 'ALL'
                    ? 'bg-banner border-active text-banner-text'
                    : 'bg-surface-muted border-subtle text-secondary hover:text-primary'
                }`}
              >
                {t.allRegions} ({activeDispatches.length})
              </button>
              {REGION_CENTERS.map((r) => {
                const count = activeDispatches.filter((d) => d.zone === r.zone).length;
                const active = selectedRegion === r.zone;
                return (
                  <button
                    key={r.zone}
                    type="button"
                    onClick={() => {
                      setSelectedRegion(r.zone);
                      setInspectedDispatchId(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[11.5px] font-bold border whitespace-nowrap shrink-0 transition ${
                      active
                        ? 'bg-banner border-active text-banner-text'
                        : 'bg-surface-muted border-subtle text-secondary hover:text-primary'
                    }`}
                  >
                    {translateZone(language, r.zone)}{' '}
                    <span className={`font-mono text-[10px] ${active ? 'text-active-text' : 'text-muted'}`}>
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-5 lg:h-[calc(100vh-225px)] lg:min-h-[500px]">
              <div className="w-full h-[380px] sm:h-[440px] lg:h-full lg:col-span-8 xl:col-span-9 bg-surface border border-subtle rounded-2xl overflow-hidden shadow-xs relative shrink-0">
                <div className="absolute inset-0">
                  <JanRakshakMap
                    ambulances={filteredAmbulances}
                    hospitals={filteredHospitals.length > 0 ? filteredHospitals : state.hospitals}
                    pickupLocation={regionCenter}
                    pickupLabel={
                      selectedRegion === 'ALL'
                        ? primaryDispatch
                          ? primaryDispatch.tripCode
                          : t.appName
                        : translateZone(language, selectedRegion)
                    }
                    selectedHospitalId={primaryDispatch?.hospitalId}
                    leg1Path={primaryDispatch?.leg1Path}
                    leg2Path={primaryDispatch?.leg2Path}
                    roadClosures={state.roadClosures}
                    rerouted={primaryDispatch?.rerouted}
                    quotaExceeded={quotaExceeded}
                    defaultZoom={selectedRegion === 'ALL' ? 11 : 13}
                    language={language}
                  />
                </div>
              </div>

              <aside className="lg:col-span-4 xl:col-span-3 max-h-[460px] lg:max-h-none bg-surface border border-subtle rounded-2xl p-4 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between pb-3 border-b border-subtle">
                  <h2 className="text-[14px] font-extrabold text-primary truncate">
                    {selectedRegion === 'ALL'
                      ? t.aiPriorityQueue
                      : translateZone(language, selectedRegion)}
                  </h2>
                  <span className="text-[11px] font-mono font-bold text-active-text tabular-nums shrink-0">
                    {filteredDispatches.length} {t.activeCountWord}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
                  {filteredDispatches.length === 0 ? (
                    <div className="text-center py-10 text-[12px] text-muted">
                      <Activity className="w-8 h-8 text-muted opacity-50 mx-auto mb-2" />
                      {selectedRegion === 'ALL' ? t.noActiveDispatches : t.regionCasesEmpty}
                    </div>
                  ) : (
                    filteredDispatches.map((d) => {
                      const hosp = state.hospitals.find((h) => h.id === d.hospitalId);
                      const isInspected = inspectedDispatchId === d.id;
                      return (
                        <div
                          key={d.id}
                          className={`p-3 rounded-xl border space-y-1.5 transition ${
                            isInspected
                              ? 'border-active bg-banner'
                              : 'border-subtle bg-surface-muted'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                                d.priority.level === 'P5'
                                  ? 'bg-cta text-white'
                                  : 'bg-amber-500 text-white'
                              }`}
                            >
                              {d.priority.level} · {d.priority.score}
                            </span>
                            <span className="text-[10.5px] font-mono text-muted">{d.tripCode}</span>
                          </div>
                          <div className="text-[12.5px] font-bold text-primary truncate">
                            {translateCondition(language, d.condition)} ({d.patientCount})
                          </div>
                          <div className="text-[11px] text-secondary truncate">
                            {t.regionFilterLabel}: <strong className="text-primary">{translateZone(language, d.zone)}</strong> ·{' '}
                            {translateStatus(language, d.status)}
                          </div>
                          <div className="text-[11px] text-secondary truncate">
                            {t.unitsLabel}: <strong className="text-primary">{d.assignedAmbulanceIds.join(', ')}</strong>
                          </div>
                          <div className="text-[11px] text-active-text font-semibold truncate">
                            → {hosp?.shortName} · {d.reservedBedCode}
                          </div>
                          {d.rerouted && (
                            <div className="text-[10px] font-bold text-critical-text">{t.reroutedSub}</div>
                          )}
                          <button
                            type="button"
                            onClick={() => setInspectedDispatchId(d.id)}
                            className="w-full mt-1 py-1.5 rounded-lg border border-active bg-surface hover:bg-banner text-active-text text-[11px] font-bold flex items-center justify-center gap-1.5 transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {t.viewDetailsBtn}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* TAB 2: Fleet View */}
        {tab === 'fleet' && (
          <div className="bg-surface border border-subtle rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-subtle flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-extrabold text-primary">{t.fleetHeading}</h2>
                <p className="text-[12px] text-muted">{t.fleetSub}</p>
              </div>
              <span className="text-[12px] font-mono font-bold text-secondary tabular-nums shrink-0">
                {state.ambulances.length} {t.totalUnits}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead className="bg-surface-muted border-b border-subtle text-[11px] font-bold text-secondary uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">{t.colUnitId}</th>
                    <th className="py-3 px-4">{t.colPlate}</th>
                    <th className="py-3 px-4">{t.colDriver}</th>
                    <th className="py-3 px-4">{t.colOwnership}</th>
                    <th className="py-3 px-4">{t.colVehicleType}</th>
                    <th className="py-3 px-4">{t.colCareTier}</th>
                    <th className="py-3 px-4">{t.colZone}</th>
                    <th className="py-3 px-4">{t.colState}</th>
                    <th className="py-3 px-4">{t.colUidaiRef}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-subtle">
                  {state.ambulances.map((a) => {
                    const vType = a.vehicleType || 'Small Van';
                    const rate = vType === 'Large Van' ? 18 : 12;
                    return (
                      <tr key={a.id} className="hover:bg-surface-muted transition">
                        <td className="py-3 px-4 font-mono font-bold text-primary">{a.id}</td>
                        <td className="py-3 px-4 font-mono text-secondary">{a.vehiclePlate}</td>
                        <td className="py-3 px-4 font-medium text-primary">{a.driverName}</td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`font-bold ${
                              a.ownership === 'Private' ? 'text-sky-700' : 'text-active-text'
                            }`}
                          >
                            {translateOwnership(language, a.ownership)}{' '}
                            {a.ownership === 'Private' ? '' : `(${t.freeTag})`}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-primary font-medium whitespace-nowrap">
                          {translateVehicleType(language, vType)}{' '}
                          <span className="text-[11px] font-mono text-muted">
                            (₹{rate}/{t.km})
                          </span>
                        </td>
                        <td className="py-3 px-4 text-secondary whitespace-nowrap">
                          {translateCareTier(language, a.careTier)}
                        </td>
                        <td className="py-3 px-4 text-secondary whitespace-nowrap">
                          {translateZone(language, a.zone)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded border text-[10.5px] font-bold ${
                              a.status === 'AVAILABLE'
                                ? 'bg-banner border-banner-border text-banner-text'
                                : a.status === 'OFF_DUTY'
                                ? 'bg-surface-muted border-subtle text-muted'
                                : 'bg-amber-50 border-amber-200 text-amber-800'
                            }`}
                          >
                            {translateStatus(language, a.status)}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-muted">
                          {a.uidaiReferenceToken || t.verified}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: Read-Only Hospital Status (Bed updates moved to Hospital Panel) */}
        {tab === 'beds' && (
          <div className="space-y-4">
            <div className="bg-banner border border-banner-border rounded-xl px-4 py-3 text-[12.5px] text-banner-text font-medium flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-active-text shrink-0" />
              {t.bedsBanner}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {state.hospitals.map((h) => (
                <div
                  key={h.id}
                  className="bg-surface border border-subtle rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[14.5px] font-extrabold text-primary truncate">{h.name}</h3>
                      <p className="text-[11px] text-muted">
                        {translateZone(language, h.zone)} · {t.softLockedLabel}: {h.softLockedIcu}{' '}
                        {t.icuLabel} / {h.softLockedGeneral} {t.generalLabel}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[10px] font-bold shrink-0 ${
                        h.insuranceAccepted === 'Self-Pay'
                          ? 'bg-critical border-red-300/70 text-critical-text'
                          : 'bg-banner border-banner-border text-banner-text'
                      }`}
                    >
                      {translateInsurance(language, h.insuranceAccepted)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-xl bg-surface-muted border border-subtle">
                      <div className="text-[10.5px] font-bold text-muted">
                        {t.icuBedsAvailLabel}
                      </div>
                      <div
                        className={`text-[20px] font-mono font-extrabold tabular-nums mt-0.5 ${
                          h.icuBedsAvailable === 0 ? 'text-critical-text' : 'text-active-text'
                        }`}
                      >
                        {h.icuBedsAvailable}
                        <span className="text-[11px] font-semibold text-muted">
                          /{h.icuBedsTotal}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-surface-muted border border-subtle">
                      <div className="text-[10.5px] font-bold text-muted">
                        {t.generalErBedsLabel}
                      </div>
                      <div className="text-[20px] font-mono font-extrabold text-primary tabular-nums mt-0.5">
                        {h.generalBedsAvailable}
                        <span className="text-[11px] font-semibold text-muted">
                          /{h.generalBedsTotal}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-[10.5px] font-medium text-muted pt-1 border-t border-subtle">
                    {t.hospitalReadOnlyNote}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Simulation & Fault Injection (Strictly Isolated Sandbox) */}
        {tab === 'simulation' && (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-[14px] font-extrabold text-amber-900">{t.simSandboxTitle}</h2>
                <p className="text-[12px] text-amber-800 mt-0.5">{t.simSandboxSub}</p>
              </div>
            </div>

            {simNotice && (
              <div
                className={`p-3 rounded-xl text-[12.5px] font-semibold border ${
                  simNotice.type === 'ok'
                    ? 'bg-banner border-banner-border text-banner-text'
                    : 'bg-critical border-red-300/70 text-critical-text'
                }`}
              >
                {simNotice.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                disabled={simBusy}
                onClick={() => runSim('road-closure', t.simRoadClosureTitle)}
                className="text-left p-5 rounded-2xl bg-surface border border-subtle hover:border-red-400 transition space-y-2"
              >
                <Construction className="w-6 h-6 text-critical-text" />
                <h3 className="text-[15px] font-extrabold text-primary">
                  {t.simRoadClosureTitle}
                </h3>
                <p className="text-[12px] text-secondary">{t.simRoadClosureSub}</p>
              </button>

              <button
                type="button"
                disabled={simBusy}
                onClick={() => runSim('surge', t.simSurgeTitle)}
                className="text-left p-5 rounded-2xl bg-surface border border-subtle hover:border-active transition space-y-2"
              >
                <TrendingUp className="w-6 h-6 text-active-text" />
                <h3 className="text-[15px] font-extrabold text-primary">{t.simSurgeTitle}</h3>
                <p className="text-[12px] text-secondary">{t.simSurgeSub}</p>
              </button>

              <button
                type="button"
                disabled={simBusy}
                onClick={() => runSim('traffic-spike', t.simTrafficTitle)}
                className="text-left p-5 rounded-2xl bg-surface border border-subtle hover:border-amber-400 transition space-y-2"
              >
                <Activity className="w-6 h-6 text-amber-600" />
                <h3 className="text-[15px] font-extrabold text-primary">
                  {t.simTrafficTitle} (
                  {state.simActiveFlags.heavyTraffic ? `${t.onWord} · 1.85x` : `${t.offWord} · 1.0x`})
                </h3>
                <p className="text-[12px] text-secondary">{t.simTrafficSub}</p>
              </button>

              <button
                type="button"
                disabled={simBusy}
                onClick={() => runSim('duty-refusal', t.simRefusalTitle)}
                className="text-left p-5 rounded-2xl bg-surface border border-subtle hover:border-red-400 transition space-y-2"
              >
                <ShieldAlert className="w-6 h-6 text-critical-text" />
                <h3 className="text-[15px] font-extrabold text-primary">{t.simRefusalTitle}</h3>
                <p className="text-[12px] text-secondary">{t.simRefusalSub}</p>
              </button>
            </div>

            <div className="pt-2">
              <button
                type="button"
                disabled={simBusy}
                onClick={() => runSim('reset', t.simResetBtn)}
                className="px-4 py-2.5 rounded-xl border border-subtle bg-surface hover:bg-surface-muted text-[12.5px] font-bold text-primary inline-flex items-center gap-2 transition"
              >
                <RotateCcw className="w-4 h-4 text-active-text" />
                {t.simResetBtn}
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: Duty & Compliance Logs */}
        {tab === 'logs' && (
          <div className="bg-surface border border-subtle rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-subtle flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-extrabold text-primary">{t.logsHeading}</h2>
                <p className="text-[12px] text-muted">{t.logsSub}</p>
              </div>
              <span className="text-[12px] font-mono font-bold text-secondary tabular-nums shrink-0">
                {state.complianceLogs.length} {t.entriesWord}
              </span>
            </div>
            <div className="divide-y divide-subtle max-h-[600px] overflow-y-auto">
              {state.complianceLogs.map((log) => {
                const badgeCls =
                  log.severity === 'critical'
                    ? 'bg-critical text-critical-text border-red-300/70'
                    : log.severity === 'warning'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : log.severity === 'success'
                    ? 'bg-banner text-banner-text border-banner-border'
                    : 'bg-surface-muted text-secondary border-subtle';
                return (
                  <div
                    key={log.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-surface-muted transition"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${badgeCls}`}
                        >
                          {log.eventType}
                        </span>
                        <span className="text-[11px] font-semibold text-secondary">
                          {log.actor}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-primary">{log.summary}</p>
                    </div>
                    <span className="text-[11px] font-mono text-muted whitespace-nowrap shrink-0 tabular-nums">
                      {new Date(log.timestamp).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Trip Monitor Details Modal */}
      {inspectedDispatch && (() => {
        const amb = state.ambulances.find((a) => a.id === inspectedDispatch.primaryAmbulanceId);
        const hosp = state.hospitals.find((h) => h.id === inspectedDispatch.hospitalId);
        const activeRoute = inspectedDispatch.routeOptions?.find(
          (r) => r.id === inspectedDispatch.selectedRouteId
        );
        const stepIndex =
          inspectedDispatch.status === 'AT_HOSPITAL' || inspectedDispatch.status === 'COMPLETED'
            ? 2
            : inspectedDispatch.status === 'PICKED_UP'
            ? 1
            : 0;

        return (
          <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
            <div className="bg-surface rounded-2xl border border-subtle shadow-xl w-full max-w-[460px] overflow-hidden">
              <div className="px-4 py-3 border-b border-subtle flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-[14.5px] font-extrabold text-primary">
                    {t.tripDetailsTitle} · {inspectedDispatch.tripCode}
                  </h3>
                  <p className="text-[11px] text-muted">
                    {translateZone(language, inspectedDispatch.zone)} ·{' '}
                    {translateCondition(language, inspectedDispatch.condition)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={t.close}
                  onClick={() => setInspectedDispatchId(null)}
                  className="p-1.5 rounded-lg text-secondary hover:bg-surface-muted hover:text-primary transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3 text-[12px]">
                {/* 3-Step Trip Progress */}
                <div className="p-3 rounded-xl bg-surface-muted border border-subtle">
                  <div className="flex items-center justify-between text-[11px] mb-2">
                    <span className="font-bold text-primary">{t.tripProgressLabel}</span>
                    <span className="font-semibold text-active-text">
                      {translateStatus(language, inspectedDispatch.status)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { label: t.stepPickup, active: stepIndex >= 0 },
                      { label: t.stepPickedUp, active: stepIndex >= 1 },
                      { label: t.stepHospital, active: stepIndex >= 2 },
                    ].map((s, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className={`h-1.5 rounded-full ${s.active ? 'bg-active' : 'bg-subtle'}`} />
                        <div className={`text-[10px] font-bold ${s.active ? 'text-active-text' : 'text-muted'}`}>
                          {s.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-xl border border-subtle bg-surface">
                    <div className="text-[10px] text-muted font-semibold">{t.colDriver}</div>
                    <div className="font-bold text-primary truncate mt-0.5">
                      {amb?.driverName || inspectedDispatch.primaryAmbulanceId}
                    </div>
                    <div className="text-[10.5px] font-mono text-muted truncate">
                      {inspectedDispatch.primaryAmbulanceId} ·{' '}
                      {translateVehicleType(language, inspectedDispatch.fare.vehicleType || 'Small Van')}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl border border-subtle bg-surface">
                    <div className="text-[10px] text-muted font-semibold">{t.hospitalDestination}</div>
                    <div className="font-bold text-primary truncate mt-0.5">
                      {hosp?.shortName || inspectedDispatch.hospitalId}
                    </div>
                    <div className="text-[10.5px] text-active-text font-semibold truncate">
                      {inspectedDispatch.reservedBedCode}
                    </div>
                  </div>
                </div>

                {activeRoute && (
                  <div className="p-2.5 rounded-xl border border-subtle bg-surface-muted">
                    <div className="text-[10px] text-muted font-semibold">{t.activeRouteLabel}</div>
                    <div className="font-bold text-primary mt-0.5">
                      {activeRoute.label} ({activeRoute.distanceKm.toFixed(1)} {t.km} · {activeRoute.etaMinutes} {t.min})
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-xl border border-subtle bg-surface">
                    <div className="text-[10px] text-muted font-semibold">{t.paymentStatusCol}</div>
                    <div className="flex items-center gap-1 font-bold text-primary mt-0.5">
                      {inspectedDispatch.paymentStatus === 'PAID' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-active-text" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      <span>
                        {inspectedDispatch.paymentStatus === 'PAID' ? t.paidBadge : t.pendingBadge} · ₹
                        {inspectedDispatch.fare.totalPayable.toFixed(0)}
                      </span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl border border-subtle bg-surface">
                    <div className="text-[10px] text-muted font-semibold">{t.hospitalPayoutCol}</div>
                    <div className="flex items-center gap-1 font-bold text-primary mt-0.5">
                      {inspectedDispatch.hospitalPayoutStatus === 'PAID' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-active-text" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      <span>
                        {inspectedDispatch.hospitalPayoutStatus === 'PAID'
                          ? t.driverPaidBadge
                          : t.payoutPendingBadge}{' '}
                        · ₹{(inspectedDispatch.fare.totalDriverPayout ?? 300).toFixed(0)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-subtle bg-surface-muted">
                <button
                  type="button"
                  onClick={() => setInspectedDispatchId(null)}
                  className="w-full py-2.5 rounded-xl bg-cta hover:bg-cta-hover text-white font-bold text-[12.5px] transition"
                >
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
