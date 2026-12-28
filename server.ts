import http from 'http';
import path from 'path';
import express from 'express';
import dotenv from 'dotenv';
import { Server as SocketIOServer } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import {
  ActiveDispatch,
  AmbulanceCareTier,
  AmbulanceUnit,
  AmbulanceVehicleType,
  AppStateSnapshot,
  ComplianceEventType,
  DocVerificationStatus,
  EmergencyCondition,
  InsuranceMode,
  LatLng,
  OwnershipTier,
  PaymentMethod,
} from './src/shared/types.ts';
import { JsonFileRepository } from './server/repository.ts';
import {
  buildHospitalRouteOptions,
  buildPath,
  calculateFare,
  computePriority,
  detectPuneRegion,
  estimateMinutes,
  haversineKm,
  interpolateAlongPath,
  rankHospitalsForIncident,
  selectOptimalAmbulances,
} from './server/aiEngine.ts';
import { DRIVER_AVATAR_ONE_URL } from './server/seedData.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const repo = new JsonFileRepository();
let state: AppStateSnapshot = repo.load();

function addLog(
  eventType: ComplianceEventType,
  actor: string,
  summary: string,
  severity: 'info' | 'warning' | 'critical' | 'success' = 'info',
  refs?: { dispatchId?: string; ambulanceId?: string; hospitalId?: string }
) {
  state.complianceLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    eventType,
    actor,
    summary,
    severity,
    ...refs,
  });
  if (state.complianceLogs.length > 150) {
    state.complianceLogs = state.complianceLogs.slice(0, 150);
  }
}

function formatTime(date = new Date()): string {
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function persist() {
  repo.save(state);
}

function findAvailableHospitalForBed(
  preferredId: string | undefined,
  pickup: LatLng,
  needsIcu: boolean
) {
  const ranked = rankHospitalsForIncident(state.hospitals, pickup, needsIcu, state.trafficMultiplier);
  if (preferredId) {
    const match = ranked.find((r) => r.hospital.id === preferredId);
    if (match) return match;
  }
  return ranked[0];
}

function lockBed(hospitalId: string, bedType: 'ICU' | 'General'): string {
  const hosp = state.hospitals.find((h) => h.id === hospitalId);
  if (!hosp) return 'ER-01';
  if (bedType === 'ICU' && hosp.icuBedsAvailable > 0) {
    hosp.icuBedsAvailable -= 1;
    hosp.softLockedIcu += 1;
    return `ICU Bed #${String(hosp.softLockedIcu + 3).padStart(2, '0')}`;
  }
  if (hosp.generalBedsAvailable > 0) {
    hosp.generalBedsAvailable -= 1;
    hosp.softLockedGeneral += 1;
    return `Gen ER #${String(hosp.softLockedGeneral + 10).padStart(2, '0')}`;
  }
  return 'ER-Overflow-01';
}

function releaseBed(hospitalId: string, bedType: 'ICU' | 'General') {
  const hosp = state.hospitals.find((h) => h.id === hospitalId);
  if (!hosp) return;
  if (bedType === 'ICU' && hosp.softLockedIcu > 0) {
    hosp.softLockedIcu -= 1;
    hosp.icuBedsAvailable = Math.min(hosp.icuBedsTotal, hosp.icuBedsAvailable + 1);
  } else if (bedType === 'General' && hosp.softLockedGeneral > 0) {
    hosp.softLockedGeneral -= 1;
    hosp.generalBedsAvailable = Math.min(hosp.generalBedsTotal, hosp.generalBedsAvailable + 1);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  const httpServer = http.createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST', 'PUT'] },
  });

  function broadcastSnapshot() {
    io.emit('state:snapshot', state);
  }

  io.on('connection', (socket) => {
    socket.emit('state:snapshot', state);
    socket.on('request:sync', () => {
      socket.emit('state:snapshot', state);
    });
  });

  // Health & Bootstrap
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, ambulances: state.ambulances.length, hospitals: state.hospitals.length });
  });

  app.get('/api/bootstrap', (_req, res) => {
    res.json(state);
  });

  // Create Autonomous AI Dispatch
  app.post('/api/dispatch/book', (req, res) => {
    const {
      pickupAddress = 'Shivajinagar, Pune',
      pickupLocation = { lat: 18.5308, lng: 73.8475 },
      condition = 'Road Accident / Trauma' as EmergencyCondition,
      patientCount = 1,
      requestedTier = 'Standard' as AmbulanceCareTier,
      requestedVehicleType = 'Small Van' as AmbulanceVehicleType,
      preferredHospitalId,
      patientName,
      preferredOwnership,
    } = req.body ?? {};

    const cleanVehicleType: AmbulanceVehicleType =
      requestedVehicleType === 'Large Van' ? 'Large Van' : 'Small Van';
    const cleanCount = Math.max(1, Math.min(8, Number(patientCount) || 1));
    const availCount = state.ambulances.filter((a) => a.status === 'AVAILABLE').length;
    const priority = computePriority(condition, cleanCount, requestedTier, availCount);

    let chosenUnits = selectOptimalAmbulances(
      state.ambulances,
      pickupLocation,
      condition,
      cleanCount,
      requestedTier,
      state.trafficMultiplier,
      [],
      cleanVehicleType
    );

    if (preferredOwnership && chosenUnits.length > 0) {
      const matchOwn =
        state.ambulances.find(
          (a) =>
            a.status === 'AVAILABLE' &&
            a.ownership === preferredOwnership &&
            a.vehicleType === cleanVehicleType
        ) ||
        state.ambulances.find(
          (a) => a.status === 'AVAILABLE' && a.ownership === preferredOwnership
        );
      if (matchOwn) {
        chosenUnits = [matchOwn, ...chosenUnits.filter((c) => c.id !== matchOwn.id)];
      }
    }

    if (chosenUnits.length === 0) {
      res.status(409).json({ error: 'All units currently dispatched. Retry after completing an active trip.' });
      return;
    }

    const primaryUnit = chosenUnits[0];
    const needsIcu =
      requestedTier === 'ICU' ||
      condition === 'Cardiac / Chest Pain' ||
      condition === 'Multi-Vehicle Road Crash' ||
      cleanCount >= 3;

    const chosenHospRank = findAvailableHospitalForBed(preferredHospitalId, pickupLocation, needsIcu);
    const destHospital = chosenHospRank.hospital;
    const reservedBedType: 'ICU' | 'General' =
      needsIcu && destHospital.icuBedsAvailable > 0 ? 'ICU' : 'General';
    const reservedBedCode = lockBed(destHospital.id, reservedBedType);

    // Split hospitals automatically if multi-patient incident exceeds single hospital ICU capacity
    const splitHospitalIds = [destHospital.id];
    if (cleanCount >= 3) {
      const ranked = rankHospitalsForIncident(state.hospitals, pickupLocation, true, state.trafficMultiplier);
      if (ranked[1] && !splitHospitalIds.includes(ranked[1].hospital.id)) {
        splitHospitalIds.push(ranked[1].hospital.id);
      }
    }

    const leg1 = buildPath(primaryUnit.location, pickupLocation, state.roadClosures);
    const routeOptions = buildHospitalRouteOptions(
      pickupLocation,
      destHospital.location,
      state.roadClosures,
      state.trafficMultiplier
    );
    const defaultRoute = routeOptions.find((r) => r.isRecommended) || routeOptions[0];
    const leg1Dist = Number(Math.max(0.9, haversineKm(primaryUnit.location, pickupLocation) * 1.25).toFixed(1));
    const leg2Dist = defaultRoute.distanceKm;
    const leg1Eta = estimateMinutes(leg1Dist / 1.25, state.trafficMultiplier);
    const leg2Eta = defaultRoute.etaMinutes;

    const dispatchId = `DSP-${Date.now().toString(36).toUpperCase()}`;
    const tripCode = `JR-${Math.floor(100000 + Math.random() * 900000)}`;
    const zone = detectPuneRegion(pickupLocation, pickupAddress);

    const totalKm = Number((leg1Dist + leg2Dist + 4.8).toFixed(1));
    const totalMins = leg1Eta + leg2Eta + 8;
    const fare = calculateFare(
      primaryUnit.ownership,
      primaryUnit.careTier,
      primaryUnit.vehicleType,
      totalKm,
      totalMins
    );

    const earlyDocs = structuredClone(state.profile.documents).map((d) => ({
      ...d,
      status: d.type === 'aadhaar' || d.type === 'pmjay' ? ('PENDING' as DocVerificationStatus) : d.status,
      updatedAt: new Date().toISOString(),
    }));

    const dispatch: ActiveDispatch = {
      id: dispatchId,
      tripCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      patientName: patientName || state.profile.fullName,
      patientAge: state.profile.age,
      patientGender: state.profile.gender,
      patientPhone: state.profile.phone,
      bloodGroup: state.profile.bloodGroup,
      zone,
      pickupAddress,
      pickupLocation,
      condition,
      patientCount: cleanCount,
      requestedTier,
      requestedVehicleType: cleanVehicleType,
      priority,
      assignedAmbulanceIds: chosenUnits.map((u) => u.id),
      primaryAmbulanceId: primaryUnit.id,
      hospitalId: destHospital.id,
      splitHospitalIds,
      reservedBedType,
      reservedBedCode,
      status: 'EN_ROUTE',
      leg1Path: leg1.path,
      leg2Path: defaultRoute.path,
      leg1Progress: 0.04,
      leg2Progress: 0,
      leg1EtaMinutes: leg1Eta,
      leg2EtaMinutes: leg2Eta,
      leg1DistanceKm: leg1Dist,
      leg2DistanceKm: leg2Dist,
      rerouted: leg1.rerouted || defaultRoute.hazards.some((h) => h.type === 'closed_road'),
      rerouteReason: leg1.reason || null,
      selectedRouteId: defaultRoute.id,
      routeOptions,
      pickupTimestamp: formatTime(),
      fare,
      paymentStatus: fare.isFree ? 'PAID' : 'PENDING',
      hospitalPayoutStatus: 'PENDING',
      earlyVerificationDocs: earlyDocs,
      admissionPreApproved: false,
      bedReadiness: {
        ventilatorReady: reservedBedType === 'ICU',
        monitorReady: true,
        staffAssigned: 'Dr. Patel / Nurse Triage',
      },
      declinedByAmbulanceIds: [],
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'emt',
          text: `${primaryUnit.id} dispatched autonomously. En route via fastest AI route (${leg1Eta} min).`,
          time: formatTime(),
        },
      ],
    };

    for (const u of chosenUnits) {
      const target = state.ambulances.find((a) => a.id === u.id);
      if (target) {
        target.status = 'EN_ROUTE';
        target.activeDispatchId = dispatchId;
        target.etaMinutes = estimateMinutes(haversineKm(target.location, pickupLocation), state.trafficMultiplier);
      }
    }

    state.dispatches.unshift(dispatch);

    addLog(
      'AI_DISPATCH_ASSIGNED',
      'AI Dispatch Engine',
      `${tripCode}: ${priority.level} (${priority.label}) • Assigned ${chosenUnits.map((u) => u.id).join(', ')} (${primaryUnit.ownership} · ${primaryUnit.vehicleType}) → ${destHospital.shortName}.`,
      priority.level === 'P5' ? 'critical' : 'info',
      { dispatchId, ambulanceId: primaryUnit.id, hospitalId: destHospital.id }
    );

    if (chosenUnits.length > 1) {
      addLog(
        'MULTI_UNIT_SCALED',
        'AI Auto-Scaler',
        `1-to-N scaling activated for ${cleanCount} patients: ${chosenUnits.length} ambulances assigned across ${splitHospitalIds.length} hospital(s).`,
        'warning',
        { dispatchId }
      );
    }

    addLog(
      'BED_SOFT_LOCKED',
      destHospital.name,
      `${reservedBedCode} (${reservedBedType}) atomically reserved for ${tripCode}.`,
      'success',
      { dispatchId, hospitalId: destHospital.id }
    );

    addLog(
      'EARLY_DOC_PUSHED',
      'Health Vault Bridge',
      `4 patient verification documents pushed early to ${destHospital.shortName} Admissions Desk.`,
      'info',
      { dispatchId, hospitalId: destHospital.id }
    );

    persist();
    io.emit('dispatch:created', dispatch);
    io.emit('hospital:incoming_alert', {
      dispatchId,
      hospitalId: destHospital.id,
      patientName: dispatch.patientName,
      etaMinutes: leg1Eta + leg2Eta,
      priority: priority.level,
      reservedBedCode,
    });
    broadcastSnapshot();
    res.status(201).json(dispatch);
  });

  // Select / Swap Hospital with atomic soft-lock transfer
  app.post('/api/dispatch/:id/select-hospital', (req, res) => {
    const dispatch = state.dispatches.find((d) => d.id === req.params.id);
    if (!dispatch) {
      res.status(404).json({ error: 'Dispatch not found' });
      return;
    }
    const { hospitalId } = req.body ?? {};
    const nextHosp = state.hospitals.find((h) => h.id === hospitalId);
    if (!nextHosp) {
      res.status(404).json({ error: 'Hospital not found' });
      return;
    }

    if (dispatch.hospitalId !== nextHosp.id) {
      releaseBed(dispatch.hospitalId, dispatch.reservedBedType);
      addLog(
        'BED_LOCK_RELEASED',
        'Soft-Lock Manager',
        `Released ${dispatch.reservedBedCode} after hospital switch.`,
        'info',
        { dispatchId: dispatch.id, hospitalId: dispatch.hospitalId }
      );

      const nextBedType: 'ICU' | 'General' =
        dispatch.requestedTier === 'ICU' && nextHosp.icuBedsAvailable > 0 ? 'ICU' : 'General';
      dispatch.hospitalId = nextHosp.id;
      dispatch.reservedBedType = nextBedType;
      dispatch.reservedBedCode = lockBed(nextHosp.id, nextBedType);

      const routeOptions = buildHospitalRouteOptions(
        dispatch.pickupLocation,
        nextHosp.location,
        state.roadClosures,
        state.trafficMultiplier
      );
      const defaultRoute = routeOptions.find((r) => r.isRecommended) || routeOptions[0];
      dispatch.routeOptions = routeOptions;
      dispatch.selectedRouteId = defaultRoute.id;
      dispatch.leg2Path = defaultRoute.path;
      dispatch.leg2DistanceKm = defaultRoute.distanceKm;
      dispatch.leg2EtaMinutes = defaultRoute.etaMinutes;
      dispatch.rerouted =
        dispatch.rerouted || defaultRoute.hazards.some((h) => h.type === 'closed_road');
      dispatch.updatedAt = new Date().toISOString();

      const amb = state.ambulances.find((a) => a.id === dispatch.primaryAmbulanceId);
      if (amb) {
        dispatch.fare = calculateFare(
          amb.ownership,
          amb.careTier,
          amb.vehicleType,
          dispatch.leg1DistanceKm + dispatch.leg2DistanceKm + 4.2,
          dispatch.leg1EtaMinutes + dispatch.leg2EtaMinutes + 8
        );
      }

      addLog(
        'BED_SOFT_LOCKED',
        nextHosp.name,
        `${dispatch.reservedBedCode} soft-locked & Health Vault documents forwarded for early verification.`,
        'success',
        { dispatchId: dispatch.id, hospitalId: nextHosp.id }
      );
      persist();
      io.emit('hospital:incoming_alert', {
        dispatchId: dispatch.id,
        hospitalId: nextHosp.id,
        patientName: dispatch.patientName,
        etaMinutes: dispatch.leg1EtaMinutes + dispatch.leg2EtaMinutes,
        priority: dispatch.priority.level,
        reservedBedCode: dispatch.reservedBedCode,
      });
      broadcastSnapshot();
    }
    res.json(dispatch);
  });

  // Cancel Dispatch within 60-second grace window
  app.post('/api/dispatch/:id/cancel', (req, res) => {
    const idx = state.dispatches.findIndex((d) => d.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Dispatch not found' });
      return;
    }
    const dispatch = state.dispatches[idx];
    if (dispatch.status === 'PICKED_UP' || dispatch.status === 'AT_HOSPITAL' || dispatch.status === 'COMPLETED') {
      res.status(409).json({ error: 'Ambulance already picked up patient or completed trip.' });
      return;
    }
    const elapsedMs = Date.now() - new Date(dispatch.createdAt).getTime();
    if (elapsedMs > 65000) {
      res.status(409).json({ error: 'Cancellation window (1 minute) has closed.' });
      return;
    }

    // Release assigned ambulance(s)
    for (const ambId of dispatch.assignedAmbulanceIds) {
      const amb = state.ambulances.find((a) => a.id === ambId);
      if (amb) {
        amb.status = 'AVAILABLE';
        amb.activeDispatchId = null;
      }
    }

    // Release soft-locked hospital bed
    releaseBed(dispatch.hospitalId, dispatch.reservedBedType);

    // Remove cancelled dispatch
    state.dispatches.splice(idx, 1);

    addLog(
      'DISPATCH_CANCELLED',
      dispatch.patientName || 'Citizen',
      `${dispatch.tripCode} cancelled within 60-second window. Released ${dispatch.assignedAmbulanceIds.join(', ')} and ${dispatch.reservedBedCode}.`,
      'warning',
      { dispatchId: dispatch.id, ambulanceId: dispatch.primaryAmbulanceId, hospitalId: dispatch.hospitalId }
    );

    persist();
    broadcastSnapshot();
    res.json({ cancelled: true, dispatchId: dispatch.id });
  });

  // Update Dispatch Status (Operator / Testing transitions)
  app.post('/api/dispatch/:id/status', (req, res) => {
    const dispatch = state.dispatches.find((d) => d.id === req.params.id);
    if (!dispatch) {
      res.status(404).json({ error: 'Dispatch not found' });
      return;
    }
    const { status } = req.body ?? {};
    const valid = ['ASSIGNED', 'EN_ROUTE', 'PICKED_UP', 'AT_HOSPITAL', 'COMPLETED'];
    if (!valid.includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    dispatch.status = status;
    dispatch.updatedAt = new Date().toISOString();

    if (status === 'PICKED_UP') {
      dispatch.leg1Progress = 1;
      dispatch.leg1EtaMinutes = 0;
      dispatch.pickupTimestamp = formatTime();
    } else if (status === 'AT_HOSPITAL') {
      dispatch.leg1Progress = 1;
      dispatch.leg2Progress = 1;
      dispatch.leg1EtaMinutes = 0;
      dispatch.leg2EtaMinutes = 0;
      dispatch.dropoffTimestamp = formatTime();
      const amb = state.ambulances.find((a) => a.id === dispatch.primaryAmbulanceId);
      if (amb) {
        dispatch.fare = calculateFare(
          amb.ownership,
          amb.careTier,
          amb.vehicleType,
          dispatch.leg1DistanceKm + dispatch.leg2DistanceKm + 4.8,
          dispatch.leg1EtaMinutes + dispatch.leg2EtaMinutes + 18
        );
      }
    }

    for (const ambId of dispatch.assignedAmbulanceIds) {
      const amb = state.ambulances.find((a) => a.id === ambId);
      if (amb) {
        amb.status = status === 'COMPLETED' ? 'AVAILABLE' : status;
        if (status === 'COMPLETED') amb.activeDispatchId = null;
      }
    }

    persist();
    broadcastSnapshot();
    res.json(dispatch);
  });

  // Decline / Duty Refusal -> Auto-Forward + Immutable Compliance Entry
  app.post('/api/dispatch/:id/decline', (req, res) => {
    const dispatch = state.dispatches.find((d) => d.id === req.params.id);
    if (!dispatch) {
      res.status(404).json({ error: 'Dispatch not found' });
      return;
    }
    const decliningId = req.body?.ambulanceId || dispatch.primaryAmbulanceId;
    const reason = req.body?.reason || 'Operator duty timeout / declined call';

    const oldAmb = state.ambulances.find((a) => a.id === decliningId);
    if (oldAmb) {
      oldAmb.status = 'AVAILABLE';
      oldAmb.activeDispatchId = null;
    }
    dispatch.declinedByAmbulanceIds.push(decliningId);

    const replacements = selectOptimalAmbulances(
      state.ambulances,
      dispatch.pickupLocation,
      dispatch.condition,
      1,
      dispatch.requestedTier,
      state.trafficMultiplier,
      [...dispatch.declinedByAmbulanceIds, ...dispatch.assignedAmbulanceIds]
    );

    const nextAmb =
      replacements[0] ||
      state.ambulances.find((a) => a.id !== decliningId && a.status === 'AVAILABLE');
    if (!nextAmb) {
      res.status(409).json({ error: 'No available replacement ambulance currently on duty.' });
      return;
    }

    dispatch.assignedAmbulanceIds = [
      nextAmb.id,
      ...dispatch.assignedAmbulanceIds.filter((id) => id !== decliningId),
    ];
    dispatch.primaryAmbulanceId = nextAmb.id;
    const newLeg1 = buildPath(nextAmb.location, dispatch.pickupLocation, state.roadClosures);
    dispatch.leg1Path = newLeg1.path;
    dispatch.leg1Progress = 0.05;
    dispatch.leg1DistanceKm = Number(
      Math.max(0.9, haversineKm(nextAmb.location, dispatch.pickupLocation) * 1.25).toFixed(1)
    );
    dispatch.leg1EtaMinutes = estimateMinutes(dispatch.leg1DistanceKm / 1.25, state.trafficMultiplier);
    dispatch.fare = calculateFare(
      nextAmb.ownership,
      nextAmb.careTier,
      nextAmb.vehicleType,
      dispatch.leg1DistanceKm + dispatch.leg2DistanceKm + 4.8,
      dispatch.leg1EtaMinutes + dispatch.leg2EtaMinutes + 8
    );

    nextAmb.status = 'EN_ROUTE';
    nextAmb.activeDispatchId = dispatch.id;

    dispatch.messages.push({
      id: `msg-${Date.now()}`,
      sender: 'emt',
      text: `Duty auto-forwarded from ${decliningId} to ${nextAmb.id} (${nextAmb.driverName}). En route in ${dispatch.leg1EtaMinutes} min.`,
      time: formatTime(),
    });

    addLog(
      'DUTY_REFUSAL_FORWARDED',
      decliningId,
      `Law-for-Duty Trigger: ${decliningId} refused ${dispatch.tripCode} ("${reason}"). Auto-forwarded immediately to ${nextAmb.id} (${nextAmb.ownership}).`,
      'critical',
      { dispatchId: dispatch.id, ambulanceId: decliningId }
    );

    persist();
    broadcastSnapshot();
    res.json({ dispatch, forwardedFrom: decliningId, forwardedTo: nextAmb.id });
  });

  // In-Trip Chat Message
  app.post('/api/dispatch/:id/message', (req, res) => {
    const dispatch = state.dispatches.find((d) => d.id === req.params.id);
    if (!dispatch) {
      res.status(404).json({ error: 'Dispatch not found' });
      return;
    }
    const { sender = 'citizen', text } = req.body ?? {};
    if (!text?.trim()) {
      res.status(400).json({ error: 'Message text required' });
      return;
    }
    dispatch.messages.push({
      id: `msg-${Date.now()}`,
      sender,
      text: String(text).trim(),
      time: formatTime(),
    });
    persist();
    broadcastSnapshot();
    res.json(dispatch);
  });

  // Complete Trip & Fare Settlement
  app.post('/api/dispatch/:id/complete-payment', (req, res) => {
    const dispatch = state.dispatches.find((d) => d.id === req.params.id);
    if (!dispatch) {
      res.status(404).json({ error: 'Dispatch not found' });
      return;
    }
    const { paymentMethod } = req.body ?? {};
    dispatch.paymentMethod = dispatch.fare.isFree
      ? undefined
      : ((paymentMethod || 'UPI') as PaymentMethod);
    dispatch.paymentStatus = 'PAID';
    dispatch.paidAt = new Date().toISOString();
    dispatch.status = 'COMPLETED';
    dispatch.dropoffTimestamp = dispatch.dropoffTimestamp || formatTime();

    for (const ambId of dispatch.assignedAmbulanceIds) {
      const amb = state.ambulances.find((a) => a.id === ambId);
      if (amb) {
        amb.status = 'AVAILABLE';
        amb.activeDispatchId = null;
      }
    }

    addLog(
      'TRIP_COMPLETED',
      dispatch.fare.isFree ? 'Public/Charitable EMS' : `Payment (${dispatch.paymentMethod})`,
      dispatch.fare.isFree
        ? `${dispatch.tripCode} completed • ₹0 FREE ride (${dispatch.fare.ownership}).`
        : `${dispatch.tripCode} completed • ₹${dispatch.fare.totalPayable.toFixed(2)} settled via ${dispatch.paymentMethod}.`,
      'success',
      { dispatchId: dispatch.id, ambulanceId: dispatch.primaryAmbulanceId, hospitalId: dispatch.hospitalId }
    );

    persist();
    broadcastSnapshot();
    res.json(dispatch);
  });

  // Driver selects optimized route to hospital
  app.post('/api/dispatch/:id/select-route', (req, res) => {
    const dispatch = state.dispatches.find((d) => d.id === req.params.id);
    if (!dispatch) {
      res.status(404).json({ error: 'Dispatch not found' });
      return;
    }
    const { routeId } = req.body ?? {};
    const dest = state.hospitals.find((h) => h.id === dispatch.hospitalId);
    if (!dispatch.routeOptions && dest) {
      dispatch.routeOptions = buildHospitalRouteOptions(
        dispatch.pickupLocation,
        dest.location,
        state.roadClosures,
        state.trafficMultiplier
      );
    }
    const chosen = dispatch.routeOptions?.find((r) => r.id === routeId);
    if (!chosen) {
      res.status(404).json({ error: 'Route option not found' });
      return;
    }
    dispatch.selectedRouteId = chosen.id;
    dispatch.leg2Path = chosen.path;
    dispatch.leg2DistanceKm = chosen.distanceKm;
    dispatch.leg2EtaMinutes = chosen.etaMinutes;
    dispatch.rerouted = chosen.id !== 'route-direct' || chosen.hazards.some((h) => h.type === 'closed_road');
    dispatch.rerouteReason =
      chosen.hazards.length > 0
        ? `${chosen.label}: ${chosen.hazards.map((h) => h.label).join(', ')}`
        : `${chosen.label} (${chosen.via}) selected — clear corridor`;
    dispatch.updatedAt = new Date().toISOString();

    const amb = state.ambulances.find((a) => a.id === dispatch.primaryAmbulanceId);
    if (amb) {
      dispatch.fare = calculateFare(
        amb.ownership,
        amb.careTier,
        amb.vehicleType,
        dispatch.leg1DistanceKm + dispatch.leg2DistanceKm + 4.8,
        dispatch.leg1EtaMinutes + dispatch.leg2EtaMinutes + 8
      );
    }

    addLog(
      'ROUTE_OPTIMIZED',
      dispatch.primaryAmbulanceId,
      `${dispatch.tripCode}: Driver switched to ${chosen.label} (${chosen.distanceKm} km, ${chosen.etaMinutes} min).`,
      'info',
      { dispatchId: dispatch.id, ambulanceId: dispatch.primaryAmbulanceId }
    );
    persist();
    broadcastSnapshot();
    res.json(dispatch);
  });

  // Hospital settles driver payout (₹300 first 10 km + ₹12/₹18 per km after)
  app.post('/api/dispatch/:id/hospital-payout', (req, res) => {
    const dispatch = state.dispatches.find((d) => d.id === req.params.id);
    if (!dispatch) {
      res.status(404).json({ error: 'Dispatch not found' });
      return;
    }
    const method = req.body?.method || 'Hospital NEFT / UPI';
    dispatch.hospitalPayoutStatus = 'PAID';
    dispatch.hospitalPaidAt = new Date().toISOString();
    dispatch.hospitalPayoutMethod = String(method);
    dispatch.updatedAt = new Date().toISOString();

    const hosp = state.hospitals.find((h) => h.id === dispatch.hospitalId);
    addLog(
      'HOSPITAL_PAYOUT_SETTLED',
      hosp?.shortName || 'Hospital Desk',
      `Hospital paid ₹${dispatch.fare.totalDriverPayout.toFixed(0)} to driver (${dispatch.primaryAmbulanceId}) for ${dispatch.tripCode} via ${dispatch.hospitalPayoutMethod}.`,
      'success',
      { dispatchId: dispatch.id, ambulanceId: dispatch.primaryAmbulanceId, hospitalId: dispatch.hospitalId }
    );
    persist();
    broadcastSnapshot();
    res.json(dispatch);
  });

  // Operator Availability Toggle (Available vs Not Available / Off Duty)
  app.post('/api/operator/:ambulanceId/availability', (req, res) => {
    const unit = state.ambulances.find((a) => a.id === req.params.ambulanceId);
    if (!unit) {
      res.status(404).json({ error: 'Ambulance unit not found' });
      return;
    }
    if (unit.activeDispatchId && unit.status !== 'AVAILABLE' && unit.status !== 'OFF_DUTY') {
      res.status(409).json({ error: 'Complete active trip before changing availability.' });
      return;
    }
    const available = Boolean(req.body?.available);
    unit.status = available ? 'AVAILABLE' : 'OFF_DUTY';
    addLog(
      'DRIVER_AVAILABILITY_CHANGED',
      unit.id,
      `${unit.driverName} (${unit.id}) set status to ${available ? 'AVAILABLE for auto-dispatch' : 'NOT AVAILABLE (Off Duty)'}.`,
      available ? 'success' : 'warning',
      { ambulanceId: unit.id }
    );
    persist();
    broadcastSnapshot();
    res.json(unit);
  });

  // Citizen Profile & Health Vault Update
  app.put('/api/profile', (req, res) => {
    const updates = req.body ?? {};
    state.profile = {
      ...state.profile,
      ...updates,
      documents: Array.isArray(updates.documents) ? updates.documents : state.profile.documents,
    };
    persist();
    broadcastSnapshot();
    res.json(state.profile);
  });

  // Operator Registration (with UIDAI e-KYC mock verification hook)
  app.post('/api/operator/register', (req, res) => {
    const {
      mobile,
      vehiclePlate = 'MH-12-NEW-108',
      ownership = 'Charitable' as OwnershipTier,
      careTier = 'Standard' as AmbulanceCareTier,
      vehicleType = 'Small Van' as AmbulanceVehicleType,
      driverName = 'New EMS Operator',
      zone = 'Pune City',
    } = req.body ?? {};

    const cleanVehicleType: AmbulanceVehicleType =
      vehicleType === 'Large Van' ? 'Large Van' : 'Small Van';
    const nextNum = String(state.ambulances.length + 32);
    const id = `AMB-MH12-${nextNum}`;
    const maskedSuffix = String(Math.floor(1000 + Math.random() * 8999));

    const newUnit: AmbulanceUnit = {
      id,
      unitNumber: `#${nextNum}`,
      vehiclePlate: vehiclePlate.toUpperCase(),
      driverName,
      driverPhone: mobile ? `+91${String(mobile).replace(/\D/g, '').slice(-10)}` : '+919822099999',
      driverRating: 5.0,
      driverAvatar: DRIVER_AVATAR_ONE_URL,
      ownership,
      careTier,
      vehicleType: cleanVehicleType,
      status: 'AVAILABLE',
      zone,
      location: { lat: 18.521 + (Math.random() - 0.5) * 0.02, lng: 73.856 + (Math.random() - 0.5) * 0.02 },
      heading: 0,
      etaMinutes: 4,
      activeDispatchId: null,
      equipment:
        careTier === 'ICU'
          ? ['Ventilator', 'Defibrillator', 'Oxygen', 'ECG Monitor']
          : ['Oxygen', 'Stretcher', 'First Aid Kit'],
      uidaiVerified: true,
      uidaiReferenceToken: `UIDAI-eKYC-••••${maskedSuffix}`,
    };

    state.ambulances.push(newUnit);
    addLog(
      'OPERATOR_REGISTERED',
      id,
      `Vehicle ${newUnit.vehiclePlate} (${ownership} • ${careTier} • ${cleanVehicleType}) registered & verified via UIDAI e-KYC (${newUnit.uidaiReferenceToken}).`,
      'success',
      { ambulanceId: id }
    );
    persist();
    broadcastSnapshot();
    res.status(201).json(newUnit);
  });

  // Hospital Bed & Insurance Management (Admin Tab 3 & Hospital Portal)
  app.post('/api/hospital/:hospitalId/beds', (req, res) => {
    const hosp = state.hospitals.find((h) => h.id === req.params.hospitalId);
    if (!hosp) {
      res.status(404).json({ error: 'Hospital not found' });
      return;
    }
    const { deltaIcu = 0, deltaGeneral = 0, insuranceAccepted } = req.body ?? {};
    if (deltaIcu !== 0) {
      hosp.icuBedsAvailable = Math.max(0, Math.min(hosp.icuBedsTotal, hosp.icuBedsAvailable + Number(deltaIcu)));
    }
    if (deltaGeneral !== 0) {
      hosp.generalBedsAvailable = Math.max(
        0,
        Math.min(hosp.generalBedsTotal, hosp.generalBedsAvailable + Number(deltaGeneral))
      );
    }
    if (insuranceAccepted && ['Cashless', 'TPA', 'Self-Pay'].includes(insuranceAccepted)) {
      hosp.insuranceAccepted = insuranceAccepted as InsuranceMode;
      hosp.insuranceLabel =
        insuranceAccepted === 'Cashless'
          ? 'Accepted (Life & Health / Cashless)'
          : insuranceAccepted === 'TPA'
          ? 'Accepted (Life & Health / TPA)'
          : 'Insurance Not Accepted (Self-Pay Only)';
    }

    addLog(
      'HOSPITAL_BED_UPDATED',
      hosp.shortName,
      `Beds synced: ${hosp.icuBedsAvailable} ICU • ${hosp.generalBedsAvailable} General • Insurance: ${hosp.insuranceAccepted}.`,
      'info',
      { hospitalId: hosp.id }
    );
    persist();
    broadcastSnapshot();
    res.json(hosp);
  });

  // Hospital Early Verification Document Actions
  app.post('/api/verification/:dispatchId/doc', (req, res) => {
    const dispatch = state.dispatches.find((d) => d.id === req.params.dispatchId);
    if (!dispatch) {
      res.status(404).json({ error: 'Dispatch not found' });
      return;
    }
    const { docId, status, note, preApproveAdmission } = req.body ?? {};
    if (preApproveAdmission) {
      dispatch.admissionPreApproved = true;
      dispatch.admissionPreApprovedAt = new Date().toISOString();
      dispatch.earlyVerificationDocs = dispatch.earlyVerificationDocs.map((d) =>
        d.status === 'PENDING' ? { ...d, status: 'VERIFIED', updatedAt: new Date().toISOString() } : d
      );
      addLog(
        'ADMISSION_PRE_APPROVED',
        'Hospital Admissions Desk',
        `Fast-track admission pre-approved for ${dispatch.patientName} (${dispatch.reservedBedCode}) prior to ambulance arrival.`,
        'success',
        { dispatchId: dispatch.id, hospitalId: dispatch.hospitalId }
      );
    } else if (docId && status) {
      const doc = dispatch.earlyVerificationDocs.find((d) => d.id === docId);
      if (doc) {
        doc.status = status as DocVerificationStatus;
        doc.notes = note || doc.notes;
        doc.updatedAt = new Date().toISOString();
        addLog(
          status === 'FLAGGED' ? 'EARLY_DOC_FLAGGED' : 'EARLY_DOC_VERIFIED',
          'Hospital Admissions Desk',
          `${doc.title} marked ${status} for ${dispatch.tripCode}.`,
          status === 'FLAGGED' ? 'warning' : 'success',
          { dispatchId: dispatch.id, hospitalId: dispatch.hospitalId }
        );
      }
    }
    persist();
    broadcastSnapshot();
    res.json(dispatch);
  });

  // --- ADMIN SIMULATION SANDBOX (TAB 4 ONLY) ---
  app.post('/api/sim/road-closure', (req, res) => {
    const active = state.dispatches.find((d) => d.status === 'EN_ROUTE' || d.status === 'PICKED_UP');
    const hosp = active ? state.hospitals.find((h) => h.id === active.hospitalId) : state.hospitals[0];
    const closureLoc: LatLng = active
      ? {
          lat: (active.pickupLocation.lat + hosp!.location.lat) / 2,
          lng: (active.pickupLocation.lng + hosp!.location.lng) / 2,
        }
      : { lat: 18.5245, lng: 73.8615 };

    const closure = {
      id: `RC-${Date.now()}`,
      label: req.body?.label || 'Bund Garden / Sassoon Flyover Closure',
      location: closureLoc,
      radiusMeters: 350,
      createdAt: new Date().toISOString(),
    };
    state.roadClosures.push(closure);

    for (const d of state.dispatches) {
      if (d.status === 'EN_ROUTE' || d.status === 'PICKED_UP') {
        const dest = state.hospitals.find((h) => h.id === d.hospitalId);
        const amb = state.ambulances.find((a) => a.id === d.primaryAmbulanceId);
        if (amb && d.status === 'EN_ROUTE') {
          const r1 = buildPath(amb.location, d.pickupLocation, state.roadClosures);
          d.leg1Path = r1.path;
          d.leg1Progress = 0.05;
          d.leg1EtaMinutes += 2;
        }
        if (dest) {
          const opts = buildHospitalRouteOptions(
            d.pickupLocation,
            dest.location,
            state.roadClosures,
            state.trafficMultiplier
          );
          const rec = opts.find((o) => o.isRecommended) || opts[0];
          d.routeOptions = opts;
          d.selectedRouteId = rec.id;
          d.leg2Path = rec.path;
          d.leg2DistanceKm = rec.distanceKm;
          d.leg2EtaMinutes = rec.etaMinutes;
        }
        d.rerouted = true;
        d.rerouteReason = `Road Closed: ${closure.label} • AI Rerouted`;
      }
    }

    addLog(
      'ROAD_CLOSURE_REROUTED',
      'Simulation Sandbox',
      `Injected "${closure.label}". Active ambulance polylines recalculated around blocked corridor.`,
      'warning',
      { dispatchId: active?.id }
    );
    persist();
    io.emit('sim:road_closed', closure);
    broadcastSnapshot();
    res.json({ closure, reroutedActiveCount: state.dispatches.filter((d) => d.rerouted).length });
  });

  app.post('/api/sim/surge', (_req, res) => {
    state.simActiveFlags.surgeActive = true;
    const pickup = { lat: 18.5122, lng: 73.8565 };
    const avail = state.ambulances.filter((a) => a.status === 'AVAILABLE').length;
    const priority = computePriority('Multi-Vehicle Road Crash', 4, 'ICU', avail);
    const chosen = selectOptimalAmbulances(
      state.ambulances,
      pickup,
      'Multi-Vehicle Road Crash',
      4,
      'ICU',
      state.trafficMultiplier
    );

    const hospRanked = rankHospitalsForIncident(state.hospitals, pickup, true, state.trafficMultiplier);
    const dest = hospRanked[0].hospital;
    const bedCode = lockBed(dest.id, dest.icuBedsAvailable > 0 ? 'ICU' : 'General');

    if (chosen.length > 0) {
      const primary = chosen[0];
      const l1 = buildPath(primary.location, pickup, state.roadClosures);
      const routeOptions = buildHospitalRouteOptions(
        pickup,
        dest.location,
        state.roadClosures,
        state.trafficMultiplier
      );
      const bestRoute = routeOptions.find((r) => r.isRecommended) || routeOptions[0];
      const dispatch: ActiveDispatch = {
        id: `DSP-SURGE-${Date.now().toString(36).toUpperCase()}`,
        tripCode: `JR-S${Math.floor(10000 + Math.random() * 89999)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        patientName: 'Mass Casualty Surge (4 Patients)',
        patientAge: 30,
        patientGender: 'Mixed',
        patientPhone: '108',
        bloodGroup: 'Pending Triage',
        zone: 'Pune City',
        pickupAddress: 'Swargate Junction, Pune (Surge Event)',
        pickupLocation: pickup,
        condition: 'Multi-Vehicle Road Crash',
        patientCount: 4,
        requestedTier: 'ICU',
        priority,
        assignedAmbulanceIds: chosen.map((c) => c.id),
        primaryAmbulanceId: primary.id,
        hospitalId: dest.id,
        splitHospitalIds: hospRanked.slice(0, 2).map((h) => h.hospital.id),
        reservedBedType: dest.icuBedsAvailable > 0 ? 'ICU' : 'General',
        reservedBedCode: bedCode,
        status: 'EN_ROUTE',
        leg1Path: l1.path,
        leg2Path: bestRoute.path,
        leg1Progress: 0.05,
        leg2Progress: 0,
        leg1EtaMinutes: 5,
        leg2EtaMinutes: bestRoute.etaMinutes,
        leg1DistanceKm: 3.1,
        leg2DistanceKm: bestRoute.distanceKm,
        rerouted: l1.rerouted || bestRoute.hazards.some((h) => h.type === 'closed_road'),
        rerouteReason: l1.reason || null,
        selectedRouteId: bestRoute.id,
        routeOptions,
        fare: calculateFare(primary.ownership, primary.careTier, primary.vehicleType, 8.0, 14),
        paymentStatus: primary.ownership === 'Private' ? 'PENDING' : 'PAID',
        hospitalPayoutStatus: 'PENDING',
        earlyVerificationDocs: structuredClone(state.profile.documents),
        admissionPreApproved: false,
        bedReadiness: {
          ventilatorReady: true,
          monitorReady: true,
          staffAssigned: 'Trauma Response Team B',
        },
        declinedByAmbulanceIds: [],
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'emt',
            text: `Surge auto-scaling deployed ${chosen.length} units across ${hospRanked.slice(0, 2).map((h) => h.hospital.shortName).join(' & ')}.`,
            time: formatTime(),
          },
        ],
      };

      for (const u of chosen) {
        const a = state.ambulances.find((x) => x.id === u.id);
        if (a) {
          a.status = 'EN_ROUTE';
          a.activeDispatchId = dispatch.id;
        }
      }
      state.dispatches.unshift(dispatch);

      addLog(
        'SURGE_DISPATCH_TRIGGERED',
        'Simulation Sandbox',
        `Surge +4 Patients injected at Swargate Junction: auto-scaled ${chosen.length} ambulance(s) (${chosen.map((c) => c.id).join(', ')}) & split hospital load.`,
        'critical',
        { dispatchId: dispatch.id }
      );
      persist();
      broadcastSnapshot();
      res.json(dispatch);
      return;
    }

    addLog('SURGE_DISPATCH_TRIGGERED', 'Simulation Sandbox', 'Surge triggered — all fleet units currently engaged.', 'warning');
    persist();
    broadcastSnapshot();
    res.json({ warning: 'Fleet busy' });
  });

  app.post('/api/sim/traffic-spike', (_req, res) => {
    state.simActiveFlags.heavyTraffic = !state.simActiveFlags.heavyTraffic;
    state.trafficMultiplier = state.simActiveFlags.heavyTraffic ? 1.85 : 1;

    for (const d of state.dispatches) {
      if (d.status === 'EN_ROUTE' || d.status === 'PICKED_UP') {
        d.leg1EtaMinutes = estimateMinutes(d.leg1DistanceKm / 1.25, state.trafficMultiplier);
        const dest = state.hospitals.find((h) => h.id === d.hospitalId);
        if (dest) {
          d.routeOptions = buildHospitalRouteOptions(
            d.pickupLocation,
            dest.location,
            state.roadClosures,
            state.trafficMultiplier
          );
          const cur = d.routeOptions.find((o) => o.id === d.selectedRouteId) || d.routeOptions[0];
          d.leg2EtaMinutes = cur.etaMinutes;
        } else {
          d.leg2EtaMinutes = estimateMinutes(d.leg2DistanceKm / 1.25, state.trafficMultiplier);
        }
      }
    }
    for (const a of state.ambulances) {
      a.etaMinutes = state.simActiveFlags.heavyTraffic ? Math.min(18, a.etaMinutes + 4) : Math.max(3, a.etaMinutes - 4);
    }

    addLog(
      'TRAFFIC_SPIKE_INJECTED',
      'Simulation Sandbox',
      state.simActiveFlags.heavyTraffic
        ? 'Heavy Pune peak-hour traffic spike enabled (1.85x ETA multiplier).'
        : 'Traffic conditions normalized (1.0x ETA baseline).',
      state.simActiveFlags.heavyTraffic ? 'warning' : 'info'
    );
    persist();
    broadcastSnapshot();
    res.json({ trafficMultiplier: state.trafficMultiplier, heavyTraffic: state.simActiveFlags.heavyTraffic });
  });

  app.post('/api/sim/duty-refusal', (_req, res) => {
    const active = state.dispatches.find((d) => d.status === 'EN_ROUTE');
    if (!active) {
      res.status(400).json({ error: 'Book an active ambulance first to simulate duty refusal.' });
      return;
    }
    const decliningId = active.primaryAmbulanceId;
    const oldAmb = state.ambulances.find((a) => a.id === decliningId);
    if (oldAmb) {
      oldAmb.status = 'AVAILABLE';
      oldAmb.activeDispatchId = null;
    }
    active.declinedByAmbulanceIds.push(decliningId);

    const replacements = selectOptimalAmbulances(
      state.ambulances,
      active.pickupLocation,
      active.condition,
      1,
      active.requestedTier,
      state.trafficMultiplier,
      [decliningId, ...active.declinedByAmbulanceIds]
    );
    const nextAmb = replacements[0] || state.ambulances.find((a) => a.id !== decliningId);
    if (nextAmb) {
      active.primaryAmbulanceId = nextAmb.id;
      active.assignedAmbulanceIds = [
        nextAmb.id,
        ...active.assignedAmbulanceIds.filter((id) => id !== decliningId),
      ];
      nextAmb.status = 'EN_ROUTE';
      nextAmb.activeDispatchId = active.id;
      const r1 = buildPath(nextAmb.location, active.pickupLocation, state.roadClosures);
      active.leg1Path = r1.path;
      active.leg1Progress = 0.05;
      addLog(
        'DUTY_REFUSAL_FORWARDED',
        'Simulation Sandbox',
        `Duty Refusal Simulated: ${decliningId} declined ${active.tripCode}. Instantly auto-forwarded to ${nextAmb.id} with statutory compliance entry logged.`,
        'critical',
        { dispatchId: active.id, ambulanceId: decliningId }
      );
    }
    persist();
    broadcastSnapshot();
    res.json({ dispatch: active, declinedId: decliningId, assignedId: nextAmb?.id });
  });

  app.post('/api/sim/reset', (_req, res) => {
    state = repo.reset();
    broadcastSnapshot();
    res.json(state);
  });

  // Server-authoritative live ambulance movement interpolation tick
  setInterval(() => {
    let changed = false;
    for (const d of state.dispatches) {
      if (d.status !== 'EN_ROUTE' && d.status !== 'PICKED_UP') continue;
      const amb = state.ambulances.find((a) => a.id === d.primaryAmbulanceId);
      if (!amb) continue;

      if (d.status === 'EN_ROUTE' && d.leg1Progress < 0.96) {
        d.leg1Progress = Math.min(0.96, d.leg1Progress + 0.035);
        const pos = interpolateAlongPath(d.leg1Path, d.leg1Progress);
        amb.location = pos.point;
        amb.heading = pos.heading;
        d.leg1EtaMinutes = Math.max(1, Math.round((1 - d.leg1Progress) * 6 * state.trafficMultiplier));
        changed = true;
      } else if (d.status === 'PICKED_UP' && d.leg2Progress < 0.96) {
        d.leg2Progress = Math.min(0.96, d.leg2Progress + 0.04);
        const pos = interpolateAlongPath(d.leg2Path, d.leg2Progress);
        amb.location = pos.point;
        amb.heading = pos.heading;
        d.leg2EtaMinutes = Math.max(1, Math.round((1 - d.leg2Progress) * 8 * state.trafficMultiplier));
        changed = true;
      }
    }
    if (changed) {
      io.emit(
        'ambulance:locations',
        state.ambulances.map((a) => ({
          id: a.id,
          location: a.location,
          heading: a.heading,
          status: a.status,
          etaMinutes: a.etaMinutes,
        }))
      );
    }
  }, 1600);

  // Vite Dev Middleware or Static Production Build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`JanRakshak server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start JanRakshak server:', err);
  process.exit(1);
});
