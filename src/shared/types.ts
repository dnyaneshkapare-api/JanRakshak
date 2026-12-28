export type Language = 'EN' | 'HI' | 'MR';

export type UserRole = 'landing' | 'citizen' | 'operator' | 'hospital' | 'admin';

export type OwnershipTier = 'Government' | 'Charitable' | 'Private';

export type AmbulanceCareTier = 'Standard' | 'ICU';

export type AmbulanceVehicleType = 'Small Van' | 'Large Van';

export type PuneZone =
  | 'Katraj'
  | 'Hadapsar'
  | 'Kothrud'
  | 'Pune City'
  | 'Shivajinagar'
  | 'Baner'
  | 'Wakad'
  | 'Viman Nagar';

export type AmbulanceStatus =
  | 'AVAILABLE'
  | 'OFF_DUTY'
  | 'ASSIGNED'
  | 'EN_ROUTE'
  | 'PICKED_UP'
  | 'AT_HOSPITAL';

export type PriorityLevel = 'P1' | 'P2' | 'P3' | 'P4' | 'P5';

export type EmergencyCondition =
  | 'Road Accident / Trauma'
  | 'Cardiac / Chest Pain'
  | 'Pregnancy / Labor'
  | 'Breathing Difficulty'
  | 'Multi-Vehicle Road Crash';

export type InsuranceMode = 'Cashless' | 'TPA' | 'Self-Pay';

export type DocVerificationStatus =
  | 'PENDING'
  | 'VERIFIED'
  | 'FLAGGED'
  | 'PRE_AUTHORIZED'
  | 'ACKNOWLEDGED';

export type PaymentStatus = 'PENDING' | 'PAID';

export type RouteHazardType = 'construction' | 'high_traffic' | 'closed_road';

export interface RouteHazard {
  type: RouteHazardType;
  label: string;
}

export interface RouteOption {
  id: string;
  label: string;
  via: string;
  distanceKm: number;
  etaMinutes: number;
  isShortest: boolean;
  isRecommended: boolean;
  hazards: RouteHazard[];
  path: LatLng[];
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface AmbulanceUnit {
  id: string;
  unitNumber: string;
  vehiclePlate: string;
  driverName: string;
  driverPhone: string;
  driverRating: number;
  driverAvatar: string;
  ownership: OwnershipTier;
  careTier: AmbulanceCareTier;
  vehicleType: AmbulanceVehicleType;
  status: AmbulanceStatus;
  zone: PuneZone;
  location: LatLng;
  heading: number;
  etaMinutes: number;
  activeDispatchId: string | null;
  equipment: string[];
  uidaiVerified: boolean;
  uidaiReferenceToken?: string;
}

export interface HospitalFacility {
  id: string;
  name: string;
  shortName: string;
  zone: PuneZone;
  address: string;
  location: LatLng;
  phone: string;
  icuBedsTotal: number;
  icuBedsAvailable: number;
  generalBedsTotal: number;
  generalBedsAvailable: number;
  softLockedIcu: number;
  softLockedGeneral: number;
  insuranceAccepted: InsuranceMode;
  insuranceLabel: string;
  pmJayAccepted: boolean;
  traumaCenter: boolean;
  loginId: string;
}

export interface PriorityBreakdown {
  score: number;
  level: PriorityLevel;
  label: string;
  factors: {
    peopleAtRisk: number;
    severity: number;
    timeSensitivity: number;
    resourceGap: number;
    locationRisk: number;
    dataConfidence: number;
  };
}

export interface PatientDocument {
  id: string;
  type: 'aadhaar' | 'pmjay' | 'insurance' | 'medical' | 'chronic' | 'custom';
  title: string;
  subtitle: string;
  badgeText: string;
  referenceMasked: string;
  coverAmount?: string;
  status: DocVerificationStatus;
  verifiedBy?: string;
  updatedAt: string;
  notes?: string;
}

export interface CitizenProfile {
  id: string;
  janRakshakId: string;
  fullName: string;
  age: number;
  gender: string;
  bloodGroup: string;
  phone: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  locality: string;
  avatar: string;
  allergies: string;
  chronicConditions: string;
  medications: string;
  documents: PatientDocument[];
}

export interface FareBreakdown {
  isFree: boolean;
  ownership: OwnershipTier;
  careTier: AmbulanceCareTier;
  vehicleType: AmbulanceVehicleType;
  distanceKm: number;
  durationMins: number;
  includedKm: number;
  hospitalBasePayout: number;
  baseFare: number;
  extraDistanceKm: number;
  perKmRate: number;
  extraDistanceCharge: number;
  distanceFare: number;
  totalDriverPayout: number;
  icuSurcharge: number;
  subsidyDiscount: number;
  totalPayable: number;
  note: string;
}

export type PaymentMethod = 'UPI' | 'CASH' | 'CARD' | 'WALLET_INSURANCE';

export interface ActiveDispatch {
  id: string;
  tripCode: string;
  createdAt: string;
  updatedAt: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  patientPhone: string;
  bloodGroup: string;
  zone: PuneZone;
  pickupAddress: string;
  pickupLocation: LatLng;
  condition: EmergencyCondition;
  patientCount: number;
  requestedTier: AmbulanceCareTier;
  requestedVehicleType?: AmbulanceVehicleType;
  priority: PriorityBreakdown;
  assignedAmbulanceIds: string[];
  primaryAmbulanceId: string;
  hospitalId: string;
  splitHospitalIds: string[];
  reservedBedType: 'ICU' | 'General';
  reservedBedCode: string;
  status: 'ASSIGNED' | 'EN_ROUTE' | 'PICKED_UP' | 'AT_HOSPITAL' | 'COMPLETED';
  leg1Path: LatLng[];
  leg2Path: LatLng[];
  leg1Progress: number; // 0 to 1
  leg2Progress: number; // 0 to 1
  leg1EtaMinutes: number;
  leg2EtaMinutes: number;
  leg1DistanceKm: number;
  leg2DistanceKm: number;
  rerouted: boolean;
  rerouteReason: string | null;
  selectedRouteId?: string;
  routeOptions?: RouteOption[];
  pickupTimestamp?: string;
  dropoffTimestamp?: string;
  fare: FareBreakdown;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paidAt?: string;
  hospitalPayoutStatus: PaymentStatus;
  hospitalPaidAt?: string;
  hospitalPayoutMethod?: string;
  earlyVerificationDocs: PatientDocument[];
  admissionPreApproved: boolean;
  admissionPreApprovedAt?: string;
  bedReadiness: {
    ventilatorReady: boolean;
    monitorReady: boolean;
    staffAssigned: string;
  };
  declinedByAmbulanceIds: string[];
  messages: Array<{ id: string; sender: 'citizen' | 'emt'; text: string; time: string }>;
}

export interface RoadClosure {
  id: string;
  label: string;
  location: LatLng;
  radiusMeters: number;
  createdAt: string;
}

export type ComplianceEventType =
  | 'AI_DISPATCH_ASSIGNED'
  | 'MULTI_UNIT_SCALED'
  | 'BED_SOFT_LOCKED'
  | 'BED_LOCK_RELEASED'
  | 'EARLY_DOC_PUSHED'
  | 'EARLY_DOC_VERIFIED'
  | 'EARLY_DOC_FLAGGED'
  | 'ADMISSION_PRE_APPROVED'
  | 'ROAD_CLOSURE_REROUTED'
  | 'TRAFFIC_SPIKE_INJECTED'
  | 'SURGE_DISPATCH_TRIGGERED'
  | 'DUTY_REFUSAL_FORWARDED'
  | 'HOSPITAL_BED_UPDATED'
  | 'HOSPITAL_PAYOUT_SETTLED'
  | 'DRIVER_AVAILABILITY_CHANGED'
  | 'ROUTE_OPTIMIZED'
  | 'OPERATOR_REGISTERED'
  | 'DISPATCH_CANCELLED'
  | 'TRIP_COMPLETED';

export interface ComplianceLogEntry {
  id: string;
  timestamp: string;
  eventType: ComplianceEventType;
  actor: string;
  dispatchId?: string;
  ambulanceId?: string;
  hospitalId?: string;
  summary: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
}

export interface AppStateSnapshot {
  ambulances: AmbulanceUnit[];
  hospitals: HospitalFacility[];
  dispatches: ActiveDispatch[];
  roadClosures: RoadClosure[];
  complianceLogs: ComplianceLogEntry[];
  profile: CitizenProfile;
  trafficMultiplier: number;
  simActiveFlags: {
    heavyTraffic: boolean;
    surgeActive: boolean;
  };
}

export interface OfflineAmbulanceContact {
  id: string;
  zone: 'Hadapsar' | 'Katraj' | 'Kothrud' | 'Pune City';
  name: string;
  phone: string;
  tier: 'ICU / ALS' | 'Trauma' | 'BLS' | 'Govt 108';
  ownership: OwnershipTier;
  available24x7: boolean;
  responseNote: string;
}
