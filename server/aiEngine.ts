import {
  AmbulanceCareTier,
  AmbulanceUnit,
  AmbulanceVehicleType,
  EmergencyCondition,
  FareBreakdown,
  HospitalFacility,
  LatLng,
  OwnershipTier,
  PriorityBreakdown,
  PriorityLevel,
  PuneZone,
  RoadClosure,
  RouteHazard,
  RouteOption,
} from '../src/shared/types.ts';

export const PUNE_REGIONS: Array<{ zone: PuneZone; center: LatLng }> = [
  { zone: 'Katraj', center: { lat: 18.4575, lng: 73.8588 } },
  { zone: 'Hadapsar', center: { lat: 18.5089, lng: 73.9259 } },
  { zone: 'Kothrud', center: { lat: 18.5074, lng: 73.8077 } },
  { zone: 'Pune City', center: { lat: 18.5204, lng: 73.8685 } },
  { zone: 'Shivajinagar', center: { lat: 18.5308, lng: 73.8475 } },
  { zone: 'Baner', center: { lat: 18.559, lng: 73.7868 } },
  { zone: 'Wakad', center: { lat: 18.5987, lng: 73.761 } },
  { zone: 'Viman Nagar', center: { lat: 18.5679, lng: 73.9143 } },
];

export function detectPuneRegion(location: LatLng, addressHint = ''): PuneZone {
  const lower = addressHint.toLowerCase();
  for (const r of PUNE_REGIONS) {
    if (lower.includes(r.zone.toLowerCase())) return r.zone;
  }
  if (lower.includes('swargate') || lower.includes('sassoon') || lower.includes('ruby')) {
    return 'Pune City';
  }
  if (lower.includes('fc road') || lower.includes('jm road') || lower.includes('deccan')) {
    return 'Shivajinagar';
  }
  let nearest: PuneZone = 'Pune City';
  let minD = Infinity;
  for (const r of PUNE_REGIONS) {
    const d = haversineKm(location, r.center);
    if (d < minD) {
      minD = d;
      nearest = r.zone;
    }
  }
  return nearest;
}

export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const aa =
    s1 * s1 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      s2 *
      s2;
  return R * 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
}

export function computeBearing(from: LatLng, to: LatLng): number {
  const lat1 = (from.lat * Math.PI) / 180;
  const lat2 = (to.lat * Math.PI) / 180;
  const dLng = ((to.lng - from.lng) * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/**
 * Deterministic AI Priority Scoring Formula (P1-P5):
 * score = 0.30*peopleAtRisk + 0.25*severity + 0.15*timeSensitivity
 *       + 0.10*resourceGap + 0.10*locationRisk + 0.10*dataConfidence
 */
export function computePriority(
  condition: EmergencyCondition,
  patientCount: number,
  requestedTier: AmbulanceCareTier,
  availableAmbulanceCount: number
): PriorityBreakdown {
  const peopleAtRisk = Math.min(100, 28 + patientCount * 18);

  const severityMap: Record<EmergencyCondition, number> = {
    'Multi-Vehicle Road Crash': 98,
    'Cardiac / Chest Pain': 95,
    'Breathing Difficulty': 84,
    'Pregnancy / Labor': 80,
    'Road Accident / Trauma': 86,
  };
  const severity = Math.min(
    100,
    severityMap[condition] + (requestedTier === 'ICU' ? 5 : 0)
  );

  const timeSensitivityMap: Record<EmergencyCondition, number> = {
    'Multi-Vehicle Road Crash': 96,
    'Cardiac / Chest Pain': 98,
    'Breathing Difficulty': 88,
    'Pregnancy / Labor': 85,
    'Road Accident / Trauma': 84,
  };
  const timeSensitivity = timeSensitivityMap[condition];

  const resourceGap = availableAmbulanceCount <= 2 ? 90 : availableAmbulanceCount <= 4 ? 62 : 35;
  const locationRisk = patientCount >= 3 ? 82 : 55;
  const dataConfidence = 92;

  const rawScore =
    0.30 * peopleAtRisk +
    0.25 * severity +
    0.15 * timeSensitivity +
    0.10 * resourceGap +
    0.10 * locationRisk +
    0.10 * dataConfidence;

  const score = Math.round(Math.min(100, Math.max(10, rawScore)));

  let level: PriorityLevel = 'P2';
  let label = 'Moderate';
  if (score >= 82 || condition === 'Cardiac / Chest Pain' || condition === 'Multi-Vehicle Road Crash' || patientCount >= 3) {
    level = 'P5';
    label = 'Critical';
  } else if (score >= 72) {
    level = 'P4';
    label = 'High';
  } else if (score >= 60) {
    level = 'P3';
    label = 'Urgent';
  } else if (score >= 45) {
    level = 'P2';
    label = 'Moderate';
  } else {
    level = 'P1';
    label = 'Standard';
  }

  return {
    score,
    level,
    label,
    factors: {
      peopleAtRisk,
      severity,
      timeSensitivity,
      resourceGap,
      locationRisk,
      dataConfidence,
    },
  };
}

export function determineRequiredUnits(
  condition: EmergencyCondition,
  patientCount: number,
  requestedTier: AmbulanceCareTier
): { totalUnits: number; minIcuUnits: number } {
  const needsIcu =
    requestedTier === 'ICU' ||
    condition === 'Cardiac / Chest Pain' ||
    condition === 'Multi-Vehicle Road Crash' ||
    patientCount >= 3;

  if (patientCount >= 3 || condition === 'Multi-Vehicle Road Crash') {
    const total = Math.max(2, Math.ceil(patientCount / 2));
    return { totalUnits: total, minIcuUnits: 1 };
  }
  return { totalUnits: 1, minIcuUnits: needsIcu ? 1 : 0 };
}

export function estimateMinutes(distanceKm: number, trafficMultiplier: number): number {
  const roadKm = Math.max(0.4, distanceKm * 1.28);
  const avgSpeedKmh = 30 / Math.max(1, trafficMultiplier);
  return Math.max(2, Math.round((roadKm / avgSpeedKmh) * 60));
}

export function selectOptimalAmbulances(
  ambulances: AmbulanceUnit[],
  pickup: LatLng,
  condition: EmergencyCondition,
  patientCount: number,
  requestedTier: AmbulanceCareTier,
  trafficMultiplier: number,
  excludeIds: string[] = [],
  preferredVehicleType?: AmbulanceVehicleType
): AmbulanceUnit[] {
  const { totalUnits, minIcuUnits } = determineRequiredUnits(condition, patientCount, requestedTier);
  const pool = ambulances
    .filter((a) => a.status === 'AVAILABLE' && !excludeIds.includes(a.id))
    .map((a) => ({
      unit: a,
      eta: estimateMinutes(haversineKm(a.location, pickup), trafficMultiplier),
    }))
    .sort((x, y) => x.eta - y.eta);

  if (pool.length === 0) return [];

  const chosen: AmbulanceUnit[] = [];
  if (minIcuUnits > 0) {
    const icuPick =
      (preferredVehicleType
        ? pool.find((p) => p.unit.careTier === 'ICU' && p.unit.vehicleType === preferredVehicleType)
        : undefined) || pool.find((p) => p.unit.careTier === 'ICU');
    if (icuPick) chosen.push(icuPick.unit);
  }

  if (preferredVehicleType && chosen.length < totalUnits) {
    const vehicleMatch = pool.find(
      (p) =>
        p.unit.vehicleType === preferredVehicleType &&
        !chosen.some((c) => c.id === p.unit.id)
    );
    if (vehicleMatch) chosen.push(vehicleMatch.unit);
  }

  for (const item of pool) {
    if (chosen.length >= totalUnits) break;
    if (!chosen.some((c) => c.id === item.unit.id)) {
      chosen.push(item.unit);
    }
  }
  return chosen;
}

export function rankHospitalsForIncident(
  hospitals: HospitalFacility[],
  pickup: LatLng,
  needsIcu: boolean,
  trafficMultiplier: number
): Array<{ hospital: HospitalFacility; distanceKm: number; etaMinutes: number; score: number }> {
  return hospitals
    .map((h) => {
      const dist = Math.max(0.8, haversineKm(pickup, h.location) * 1.25);
      const eta = estimateMinutes(dist / 1.25, trafficMultiplier);
      const hasIcu = h.icuBedsAvailable > 0;
      const bedScore = needsIcu ? (hasIcu ? 50 + h.icuBedsAvailable * 2 : -40) : h.generalBedsAvailable * 1.5;
      const insScore = h.insuranceAccepted === 'Cashless' ? 20 : h.insuranceAccepted === 'TPA' ? 12 : 0;
      const score = bedScore + insScore - dist * 4.5 + (h.traumaCenter ? 10 : 0);
      return {
        hospital: h,
        distanceKm: Number(dist.toFixed(1)),
        etaMinutes: eta,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function buildPath(start: LatLng, end: LatLng, roadClosures: RoadClosure[]): {
  path: LatLng[];
  rerouted: boolean;
  reason: string | null;
} {
  const steps = 14;
  const pts: LatLng[] = [];

  // Check if any road closure lies close to the straight segment midpoint
  let blocking: RoadClosure | null = null;
  for (const rc of roadClosures) {
    const segDist = haversineKm(start, end);
    const d1 = haversineKm(start, rc.location);
    const d2 = haversineKm(end, rc.location);
    if (d1 + d2 <= segDist * 1.28 + 0.5) {
      blocking = rc;
      break;
    }
  }

  // Subtle curved urban street feel
  const midLat = (start.lat + end.lat) / 2;
  const midLng = (start.lng + end.lng) / 2;
  const dLat = end.lat - start.lat;
  const dLng = end.lng - start.lng;
  const len = Math.max(0.0001, Math.hypot(dLat, dLng));
  const perpLat = -dLng / len;
  const perpLng = dLat / len;

  const detourMagnitude = blocking ? 0.011 : 0.0024;
  const ctrl: LatLng = {
    lat: midLat + perpLat * detourMagnitude,
    lng: midLng + perpLng * detourMagnitude,
  };

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const lat = inv * inv * start.lat + 2 * inv * t * ctrl.lat + t * t * end.lat;
    const lng = inv * inv * start.lng + 2 * inv * t * ctrl.lng + t * t * end.lng;
    pts.push({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
  }

  return {
    path: pts,
    rerouted: Boolean(blocking),
    reason: blocking ? `Road Closed: ${blocking.label} • AI Rerouted via bypass` : null,
  };
}

function buildCurvedCorridor(start: LatLng, end: LatLng, curveOffset: number): LatLng[] {
  const steps = 14;
  const pts: LatLng[] = [];
  const midLat = (start.lat + end.lat) / 2;
  const midLng = (start.lng + end.lng) / 2;
  const dLat = end.lat - start.lat;
  const dLng = end.lng - start.lng;
  const len = Math.max(0.0001, Math.hypot(dLat, dLng));
  const perpLat = -dLng / len;
  const perpLng = dLat / len;
  const ctrl: LatLng = {
    lat: midLat + perpLat * curveOffset,
    lng: midLng + perpLng * curveOffset,
  };
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const lat = inv * inv * start.lat + 2 * inv * t * ctrl.lat + t * t * end.lat;
    const lng = inv * inv * start.lng + 2 * inv * t * ctrl.lng + t * t * end.lng;
    pts.push({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
  }
  return pts;
}

export function buildHospitalRouteOptions(
  start: LatLng,
  end: LatLng,
  roadClosures: RoadClosure[],
  trafficMultiplier: number
): RouteOption[] {
  const baseKm = Math.max(1.4, haversineKm(start, end) * 1.25);
  const segDist = haversineKm(start, end);
  let blockingClosure: RoadClosure | null = null;
  for (const rc of roadClosures) {
    const d1 = haversineKm(start, rc.location);
    const d2 = haversineKm(end, rc.location);
    if (d1 + d2 <= segDist * 1.28 + 0.5) {
      blockingClosure = rc;
      break;
    }
  }

  const directHazards: RouteHazard[] = [];
  if (blockingClosure) {
    directHazards.push({ type: 'closed_road', label: `Closed: ${blockingClosure.label}` });
  }
  if (trafficMultiplier > 1.2) {
    directHazards.push({ type: 'high_traffic', label: 'High Traffic (+85% delay)' });
  } else {
    directHazards.push({ type: 'high_traffic', label: 'Moderate Signal Traffic' });
  }

  const ringHazards: RouteHazard[] = [
    { type: 'construction', label: 'Metro / Flyover Construction Work' },
  ];

  const expressHazards: RouteHazard[] = [];

  const directDist = Number(baseKm.toFixed(1));
  const expressDist = Number((baseKm * (blockingClosure ? 1.12 : 1.04)).toFixed(1));
  const ringDist = Number((baseKm * 1.22).toFixed(1));

  const directEta =
    estimateMinutes(directDist / 1.25, trafficMultiplier) + (blockingClosure ? 9 : 1);
  const expressEta = Math.max(
    2,
    estimateMinutes(expressDist / 1.25, Math.min(trafficMultiplier, 1.35)) - (blockingClosure ? 2 : 0)
  );
  const ringEta = estimateMinutes(ringDist / 1.25, trafficMultiplier) + 3;

  const options: RouteOption[] = [
    {
      id: 'route-express',
      label: 'Optimal Corridor',
      via: 'Green Wave Bypass',
      distanceKm: expressDist,
      etaMinutes: expressEta,
      isShortest: false,
      isRecommended: true,
      hazards: expressHazards,
      path: buildCurvedCorridor(start, end, blockingClosure ? 0.012 : 0.0045),
    },
    {
      id: 'route-direct',
      label: 'Direct Main Road',
      via: 'City Arterial',
      distanceKm: directDist,
      etaMinutes: directEta,
      isShortest: true,
      isRecommended: false,
      hazards: directHazards,
      path: buildCurvedCorridor(start, end, 0.0012),
    },
    {
      id: 'route-ring',
      label: 'Outer Ring Route',
      via: 'Bypass Link Rd',
      distanceKm: ringDist,
      etaMinutes: ringEta,
      isShortest: false,
      isRecommended: false,
      hazards: ringHazards,
      path: buildCurvedCorridor(start, end, -0.0095),
    },
  ];

  const minEta = Math.min(...options.map((o) => o.etaMinutes));
  let recAssigned = false;
  return options.map((opt) => {
    const hasClosure = opt.hazards.some((h) => h.type === 'closed_road');
    const isRec = !recAssigned && !hasClosure && opt.etaMinutes === minEta;
    if (isRec) recAssigned = true;
    return { ...opt, isRecommended: isRec };
  });
}

export function interpolateAlongPath(path: LatLng[], progress: number): {
  point: LatLng;
  heading: number;
} {
  if (path.length === 0) return { point: { lat: 18.5204, lng: 73.8567 }, heading: 0 };
  if (path.length === 1 || progress <= 0) {
    const next = path[1] ?? path[0];
    return { point: path[0], heading: computeBearing(path[0], next) };
  }
  if (progress >= 1) {
    const prev = path[path.length - 2] ?? path[0];
    return { point: path[path.length - 1], heading: computeBearing(prev, path[path.length - 1]) };
  }
  const exactIdx = progress * (path.length - 1);
  const idx = Math.floor(exactIdx);
  const frac = exactIdx - idx;
  const a = path[idx];
  const b = path[Math.min(path.length - 1, idx + 1)];
  return {
    point: {
      lat: a.lat + (b.lat - a.lat) * frac,
      lng: a.lng + (b.lng - a.lng) * frac,
    },
    heading: computeBearing(a, b),
  };
}

export const VEHICLE_PRICING = {
  includedKm: 10,
  baseHospitalPayout: 300,
  perKmAfterBase: {
    'Small Van': 12,
    'Large Van': 18,
  } as Record<AmbulanceVehicleType, number>,
};

/**
 * Vehicle Type & Hospital-to-Driver Payout Rule:
 * - First 10 km: Hospital pays ₹300 to driver (for both Small Van & Large Van)
 * - After 10 km:
 *   - Small Van: ₹12 / km
 *   - Large Van: ₹18 / km
 * - Government & Charitable: Patient pays ₹0.00 FREE (Hospital settles driver payout)
 * - Private: Distance-based fare matches ₹300 base (first 10 km) + ₹12/km or ₹18/km after 10 km
 */
export function calculateFare(
  ownership: OwnershipTier,
  careTier: AmbulanceCareTier,
  vehicleType: AmbulanceVehicleType,
  distanceKm: number,
  durationMins: number
): FareBreakdown {
  const cleanDist = Number(Math.max(1.2, distanceKm).toFixed(1));
  const includedKm = VEHICLE_PRICING.includedKm;
  const hospitalBasePayout = VEHICLE_PRICING.baseHospitalPayout;
  const perKmRate = VEHICLE_PRICING.perKmAfterBase[vehicleType] ?? 12;
  const extraDistanceKm = Number(Math.max(0, cleanDist - includedKm).toFixed(1));
  const extraDistanceCharge = Math.round(extraDistanceKm * perKmRate);
  const totalDriverPayout = hospitalBasePayout + extraDistanceCharge;

  if (ownership === 'Government' || ownership === 'Charitable') {
    return {
      isFree: true,
      ownership,
      careTier,
      vehicleType,
      distanceKm: cleanDist,
      durationMins: Math.max(4, durationMins),
      includedKm,
      hospitalBasePayout,
      baseFare: 0,
      extraDistanceKm,
      perKmRate,
      extraDistanceCharge,
      distanceFare: 0,
      totalDriverPayout,
      icuSurcharge: 0,
      subsidyDiscount: 0,
      totalPayable: 0,
      note: `Patient pays ₹0.00 (Free ${ownership} EMS) • Hospital pays driver ₹${hospitalBasePayout} (1st ${includedKm} km) + ₹${perKmRate}/km after (${vehicleType})`,
    };
  }

  return {
    isFree: false,
    ownership,
    careTier,
    vehicleType,
    distanceKm: cleanDist,
    durationMins: Math.max(5, durationMins),
    includedKm,
    hospitalBasePayout,
    baseFare: hospitalBasePayout,
    extraDistanceKm,
    perKmRate,
    extraDistanceCharge,
    distanceFare: extraDistanceCharge,
    totalDriverPayout,
    icuSurcharge: 0,
    subsidyDiscount: 0,
    totalPayable: totalDriverPayout,
    note: `${vehicleType}: ₹${hospitalBasePayout} for 1st ${includedKm} km (Hospital → Driver) + ₹${perKmRate}/km after ${includedKm} km`,
  };
}
