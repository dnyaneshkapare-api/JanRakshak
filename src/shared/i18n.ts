import {
  AmbulanceCareTier,
  AmbulanceVehicleType,
  DocVerificationStatus,
  EmergencyCondition,
  InsuranceMode,
  Language,
  OwnershipTier,
  PaymentMethod,
} from './types';

export interface Translations {
  // Brand & common
  appName: string;
  brandSubtitle: string;
  back: string;
  switchRole: string;
  close: string;
  save: string;
  cancel: string;
  callNow: string;
  loadingDispatch: string;
  serverUnreachable: string;
  serverUnreachableSub: string;
  retryConnection: string;
  openOfflineDir: string;
  km: string;
  min: string;
  freeLabel: string;
  available: string;
  selected: string;
  recommended: string;
  verified: string;
  pending: string;
  traffic: string;
  liveMaps: string;
  puneGrid: string;

  // Landing
  welcomeTitle: string;
  roleCitizen: string;
  roleAdmin: string;
  roleHospital: string;
  roleAmbulance: string;
  offlineDirectoryBtn: string;
  emergency108: string;

  // Citizen Login
  citizenSignInTitle: string;
  citizenSignIn: string;
  citizenSignInSub: string;
  mobileNumber: string;
  mobilePlaceholder: string;
  invalidMobile: string;
  sendOtp: string;
  keepSignedIn: string;
  otpSentPrefix: string;
  otpDemoHint: string;
  otpLabel: string;
  invalidOtp: string;
  verifyAndEnter: string;
  changeMobile: string;
  orContinueWith: string;
  continueGoogle: string;
  voiceOtp: string;
  termsNoticePrefix: string;
  termsOfService: string;
  andWord: string;
  privacyPolicy: string;

  // Operator Auth
  operatorPortalTitle: string;
  signInTab: string;
  registerTab: string;
  ambulanceSignIn: string;
  ambulanceSignInSub: string;
  registeredMobile: string;
  ambulanceIdLabel: string;
  rememberDevice: string;
  signInToDuty: string;
  newAmbulancePrompt: string;
  registerNow: string;
  ambulanceRegistration: string;
  ambulanceRegistrationSub: string;
  driverNameLabel: string;
  driverNamePlaceholder: string;
  mobileForOtp: string;
  aadhaarUploadLabel: string;
  aadhaarUploadPrompt: string;
  aadhaarUploadedPrefix: string;
  aadhaarUploadHint: string;
  aadhaarSizeError: string;
  uidaiVerifiedBadge: string;
  vehicleNumber: string;
  serviceType: string;
  careTierLabel: string;
  baseZoneLabel: string;
  vehicleTypeLabel: string;
  vehicleTypeSmallOpt: string;
  vehicleTypeLargeOpt: string;
  uidaiConsentText: string;
  uidaiConsentError: string;
  registerSubmit: string;
  verifyingLabel: string;
  encryptedDispatchNote: string;

  // Hospital Login
  hospitalLoginTitle: string;
  hospitalLoginSub: string;
  hospitalNameLabel: string;
  loginIdLabel: string;
  loginIdPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  logInBtn: string;
  needHelpSupport: string;

  // Admin Login
  adminSignInTitle: string;
  adminLoginHeading: string;
  adminLoginSub: string;
  adminIdLabel: string;
  adminIdPlaceholder: string;
  loginToCommand: string;
  technicalSupport: string;

  // Citizen Home
  currentLocation: string;
  emergencyBanner: string;
  searchPlaceholder: string;
  useCurrentLocation: string;
  youAreHere: string;
  requestTransport: string;
  standardAmbulance: string;
  standardSub: string;
  advancedIcu: string;
  icuSub: string;
  vehicleTypeShort: string;
  first10KmRule: string;
  smallVanTitle: string;
  largeVanTitle: string;
  after10KmRate: string;
  patientsLabel: string;
  autoScales: string;
  autoScalesUnits: string;
  selectCondition: string;
  quickestRoute: string;
  bookEmergency: string;
  reviewAndBookUnits: string;
  dispatchingLabel: string;
  nearestUnitEta: string;
  call108: string;
  hospitalBedsBtn: string;
  bookAmbulanceHeader: string;
  selectPatientsSub: string;
  patientDetails: string;
  numPatients: string;
  smartAutoDispatch: string;
  allocatedSummary: string;
  emergencyTypePriority: string;
  ambulanceFleet: string;
  multipleUnitsAssigned: string;
  crewReadyNote: string;
  hospitalDestination: string;
  confirmBookUnits: string;
  dispatchingFleet: string;
  dispatchingUnitsPrefix: string;
  callEmergencyAssistance: string;
  bedsWord: string;

  // Live Tracking
  enRouteTitle: string;
  reroutedSub: string;
  bypassingCongestionSub: string;
  patientLocationPin: string;
  leg1Label: string;
  leg2Label: string;
  shareCopied: string;
  shareReady: string;
  assignedDriver: string;
  privateFareTag: string;
  freeTag: string;
  dispatchStatusLabel: string;
  stepPickup: string;
  stepPickedUp: string;
  stepHospital: string;
  icuLabel: string;
  generalLabel: string;
  callAmbulanceDriver: string;
  shareEta: string;
  medInfo: string;
  sos108: string;
  hospitalReachedPayment: string;
  previewRideSummary: string;
  messageEmtTitle: string;
  liveSyncSub: string;
  chatPlaceholder: string;

  // Hospital Tracker
  hospitalTracker: string;
  hospitalSub: string;
  searchHospitalsPlaceholder: string;
  liveHospitalBanner: string;
  recommendedHospitalsHeading: string;
  icuFullBadge: string;
  limitedBedsBadge: string;
  highAvailBadge: string;
  icuBedsLabel: string;
  generalBedsLabel: string;
  patientInsuranceLabel: string;
  selectedBedReserved: string;
  autoReserveNote: string;
  reservingBed: string;
  confirmHospital: string;
  softLockActiveNote: string;
  callEmergencyWard: string;

  // Profile & Health Vault
  healthVault: string;
  healthVaultSub: string;
  vaultSavedMsg: string;
  fileLimitMsg: string;
  verifiedCitizen: string;
  bloodGroupLabel: string;
  ageLabel: string;
  iceLabel: string;
  qrBannerText: string;
  viewQrCard: string;
  identityDocsHeading: string;
  medicalDocsHeading: string;
  viewDocBtn: string;
  addNewDocPrompt: string;
  updateProfile: string;
  emergencyIdTitle: string;
  maskedRefLabel: string;
  detailsLabel: string;
  coverAmountLabel: string;
  hospitalStatusLabel: string;
  closePreview: string;

  // Ride Summary & Payment
  rideSummary: string;
  emergencyResponseTrip: string;
  freeRideBannerTitle: string;
  freeRideBannerSub: string;
  privateRideBannerTitle: string;
  privateRideBannerSub: string;
  verifiedEmtDriver: string;
  pickupLabel: string;
  dropOffLabel: string;
  publicCoverageLabel: string;
  hospitalDriverPayoutTitle: string;
  first10KmHospitalPays: string;
  after10KmCharge: string;
  totalDriverPayoutLabel: string;
  patientPayableLabel: string;
  totalAmountPayable: string;
  selectPaymentMethod: string;
  payUpiTitle: string;
  payUpiSub: string;
  payCashTitle: string;
  payCashSub: string;
  payCardTitle: string;
  payCardSub: string;
  payWalletTitle: string;
  payWalletSub: string;
  completingTrip: string;
  completeFreeTrip: string;
  payAndComplete: string;
  fareFooterNote: string;

  // Offline Directory
  offlineDirectory: string;
  offlineSub: string;
  offlineBanner: string;
  callNationalHelpline: string;

  // Operator Duty Console
  onDutyLabel: string;
  operatorConsoleTitle: string;
  emsDutyPortal: string;
  stageUpdatedMsg: string;
  dutyDeclinedMsg: string;
  activeDispatchLabel: string;
  dropLabel: string;
  estimatedTotalLabel: string;
  callPatient: string;
  declineForward: string;
  tripStageTitle: string;
  markPickedUp: string;
  arrivedAtHospital: string;
  standingByTitle: string;
  standingBySub: string;

  // Hospital Early Verification Portal
  admissionsDesk: string;
  emergencyWardSub: string;
  realTimeSync: string;
  admissionsOfficer: string;
  incomingPatientLabel: string;
  etaMinsLabel: string;
  reservedViaApp: string;
  awayLabel: string;
  driverPayoutShort: string;
  earlyVerification: string;
  earlyVerificationSub: string;
  approveIdentity: string;
  flagQuery: string;
  preAuthorizeCashless: string;
  viewDetails: string;
  preApproveCashless: string;
  viewPolicyPdf: string;
  acknowledge: string;
  acknowledged: string;
  bedReadinessTitle: string;
  bedReadinessCheck: string;
  queueClearTitle: string;
  queueClearSub: string;
  admissionPreApproved: string;
  preApproveAdmission: string;
  contactIncomingEmt: string;

  // Admin Dashboard
  adminCommandTitle: string;
  adminCommandSub: string;
  liveSyncActive: string;
  reconnecting: string;
  fleetReady: string;
  activeIncidents: string;
  openIcuBeds: string;
  tabMap: string;
  tabFleet: string;
  tabBeds: string;
  tabSimulation: string;
  tabLogs: string;
  aiPriorityQueue: string;
  activeCountWord: string;
  noActiveDispatches: string;
  unitsLabel: string;
  fleetHeading: string;
  fleetSub: string;
  totalUnits: string;
  colUnitId: string;
  colPlate: string;
  colDriver: string;
  colOwnership: string;
  colVehicleType: string;
  colCareTier: string;
  colZone: string;
  colState: string;
  colUidaiRef: string;
  bedsBanner: string;
  softLockedLabel: string;
  icuBedsAvailLabel: string;
  generalErBedsLabel: string;
  capacityLabel: string;
  insuranceAcceptLabel: string;
  simSandboxTitle: string;
  simSandboxSub: string;
  simRoadClosureTitle: string;
  simRoadClosureSub: string;
  simSurgeTitle: string;
  simSurgeSub: string;
  simTrafficTitle: string;
  simTrafficSub: string;
  simRefusalTitle: string;
  simRefusalSub: string;
  simResetBtn: string;
  logsHeading: string;
  logsSub: string;
  entriesWord: string;
  simExecutedSuffix: string;
  onWord: string;
  offWord: string;

  // Payment History & Post-Arrival Gate
  paymentHistoryTitle: string;
  paymentHistorySub: string;
  paymentHistoryBtn: string;
  filterAll: string;
  filterPending: string;
  filterPaid: string;
  paidBadge: string;
  pendingBadge: string;
  payNowBtn: string;
  noTripsFound: string;
  paymentLockedTitle: string;
  paymentLockedSub: string;
  paymentUnlocksOnArrival: string;
  tripProgressLabel: string;

  // Operator Availability & Route Optimization
  availabilityTitle: string;
  availableForDispatch: string;
  notAvailableOffDuty: string;
  availabilityAutoNote: string;
  availabilityOffNote: string;
  availabilityBusyNote: string;
  routeOptimizationTitle: string;
  routeOptimizationSub: string;
  shortestRouteBadge: string;
  clearRouteLabel: string;
  activeRouteBadge: string;
  selectRouteBtn: string;
  hazardConstruction: string;
  hazardHighTraffic: string;
  hazardClosedRoad: string;

  // Hospital Bed & Payout Management
  manageBedsTitle: string;
  manageBedsSub: string;
  payDriverBtn: string;
  driverPaidBadge: string;
  payoutPendingBadge: string;
  hospitalReadOnlyNote: string;

  // Admin Region Monitoring
  regionFilterLabel: string;
  allRegions: string;
  viewDetailsBtn: string;
  tripDetailsTitle: string;
  regionCasesEmpty: string;
  paymentStatusCol: string;
  hospitalPayoutCol: string;
  activeRouteLabel: string;

  // 60-Second Cancellation Window
  cancelBookingLabel: string;
  remainingWord: string;
  cancellingBooking: string;
  cancellationWindowClosed: string;
  autoDispatchedNotice: string;
}

const EN: Translations = {
  appName: 'JanRakshak',
  brandSubtitle: 'Emergency Response & Ambulance Network',
  back: 'Back',
  switchRole: 'Switch Role',
  close: 'Close',
  save: 'Save',
  cancel: 'Cancel',
  callNow: 'CALL NOW',
  loadingDispatch: 'Connecting to JanRakshak Dispatch...',
  serverUnreachable: 'Unable to reach dispatch server',
  serverUnreachableSub: 'Please check your connection and try again.',
  retryConnection: 'Retry Connection',
  openOfflineDir: 'Open Offline Ambulance Directory',
  km: 'km',
  min: 'min',
  freeLabel: 'FREE',
  available: 'Available',
  selected: 'Selected',
  recommended: 'Recommended',
  verified: 'Verified',
  pending: 'Pending',
  traffic: 'Traffic',
  liveMaps: 'Live Maps',
  puneGrid: 'Pune Grid',

  welcomeTitle: 'Welcome to JanRakshak',
  roleCitizen: 'Citizen / Patient',
  roleAdmin: 'Administrator / Dispatcher',
  roleHospital: 'Hospital / Emergency Desk',
  roleAmbulance: 'Ambulance Operator',
  offlineDirectoryBtn: 'Offline Ambulance Directory (Pune)',
  emergency108: 'Emergency? Call National Help: 108',

  citizenSignInTitle: 'Citizen Sign In',
  citizenSignIn: 'Sign In as Citizen',
  citizenSignInSub: 'Book an ambulance in one tap and track it live.',
  mobileNumber: 'Mobile Number',
  mobilePlaceholder: 'Enter 10-digit mobile number',
  invalidMobile: 'Enter a valid 10-digit mobile number.',
  sendOtp: 'Send OTP & Continue',
  keepSignedIn: 'Keep me signed in',
  otpSentPrefix: 'OTP sent to',
  otpDemoHint: 'Use demo OTP',
  otpLabel: '6-Digit OTP',
  invalidOtp: 'Invalid OTP. Use demo OTP 123456.',
  verifyAndEnter: 'Verify & Continue',
  changeMobile: 'Change Mobile Number',
  orContinueWith: 'OR CONTINUE WITH',
  continueGoogle: 'Continue with Google',
  voiceOtp: 'Continue with Voice OTP',
  termsNoticePrefix: 'By continuing, you agree to our',
  termsOfService: 'Terms',
  andWord: 'and',
  privacyPolicy: 'Privacy Policy',

  operatorPortalTitle: 'Ambulance Operator Portal',
  signInTab: 'Sign In',
  registerTab: 'Register',
  ambulanceSignIn: 'Ambulance Sign In',
  ambulanceSignInSub: 'Access active duty and route navigation',
  registeredMobile: 'Registered Mobile Number',
  ambulanceIdLabel: 'Ambulance Unit',
  rememberDevice: 'Remember me on this device',
  signInToDuty: 'SIGN IN TO DUTY',
  newAmbulancePrompt: 'New Ambulance?',
  registerNow: 'Register Now',
  ambulanceRegistration: 'Register Ambulance',
  ambulanceRegistrationSub: 'Verify identity via UIDAI e-KYC',
  driverNameLabel: 'Driver / EMT Name',
  driverNamePlaceholder: 'e.g., Rohan Patil',
  mobileForOtp: 'Mobile Number',
  aadhaarUploadLabel: 'Aadhaar Card (Front & Back)',
  aadhaarUploadPrompt: 'Upload Aadhaar Photo',
  aadhaarUploadedPrefix: 'Uploaded:',
  aadhaarUploadHint: 'JPG or PNG · Max 5 MB',
  aadhaarSizeError: 'Image must be smaller than 5 MB.',
  uidaiVerifiedBadge: 'UIDAI e-KYC Secure Hook Active',
  vehicleNumber: 'Vehicle Number',
  serviceType: 'Service Type',
  careTierLabel: 'Care Tier',
  baseZoneLabel: 'Base Zone',
  vehicleTypeLabel: 'Vehicle Type (1st 10 km: ₹300 Hospital Payout)',
  vehicleTypeSmallOpt: '1. Small Van — ₹12/km after 10 km',
  vehicleTypeLargeOpt: '2. Large Van — ₹18/km after 10 km',
  uidaiConsentText: 'I authorize Aadhaar verification via UIDAI e-KYC.',
  uidaiConsentError: 'Please authorize UIDAI e-KYC verification first.',
  registerSubmit: 'REGISTER & VERIFY',
  verifyingLabel: 'VERIFYING...',
  encryptedDispatchNote: 'Encrypted Dispatch · UIDAI Compliant',

  hospitalLoginTitle: 'Hospital Login',
  hospitalLoginSub: 'Emergency & Trauma Desk',
  hospitalNameLabel: 'Hospital Name',
  loginIdLabel: 'Login ID',
  loginIdPlaceholder: 'Enter Login ID',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Enter password',
  logInBtn: 'Log In',
  needHelpSupport: 'Support:',

  adminSignInTitle: 'Administrator Sign In',
  adminLoginHeading: 'Administrator Login',
  adminLoginSub: 'Dispatch Command & Control',
  adminIdLabel: 'Admin ID',
  adminIdPlaceholder: 'Enter Admin ID',
  loginToCommand: 'Login to Command Center',
  technicalSupport: 'Technical Support:',

  currentLocation: 'Pickup Location',
  emergencyBanner: 'EMERGENCY AMBULANCE DISPATCH • AI-POWERED',
  searchPlaceholder: 'Search emergency pickup location...',
  useCurrentLocation: 'Use Current Location',
  youAreHere: 'You are here',
  requestTransport: 'Book Ambulance',
  standardAmbulance: 'Standard',
  standardSub: 'BLS · Oxygen',
  advancedIcu: 'Advanced ICU',
  icuSub: 'ALS · Ventilator',
  vehicleTypeShort: 'Vehicle Type',
  first10KmRule: '1st 10 km: ₹300 (Hospital)',
  smallVanTitle: '1. Small Van',
  largeVanTitle: '2. Large Van',
  after10KmRate: '/km after 10 km',
  patientsLabel: 'Patients',
  autoScales: 'Auto-scales units',
  autoScalesUnits: 'units assigned',
  selectCondition: 'Condition',
  quickestRoute: 'Fastest AI route selected',
  bookEmergency: 'BOOK AMBULANCE NOW',
  reviewAndBookUnits: 'REVIEW & BOOK',
  dispatchingLabel: 'DISPATCHING...',
  nearestUnitEta: 'Nearest unit arrives in',
  call108: 'Call 108',
  hospitalBedsBtn: 'Hospitals',
  bookAmbulanceHeader: 'Multi-Patient Dispatch',
  selectPatientsSub: 'Confirm Units & Hospital',
  patientDetails: 'Patient Details',
  numPatients: 'Number of patients',
  smartAutoDispatch: 'Smart Auto-Dispatch',
  allocatedSummary: 'Auto-assigned based on severity',
  emergencyTypePriority: 'Emergency Condition',
  ambulanceFleet: 'Assigned Fleet',
  multipleUnitsAssigned: 'Multiple Units Ready',
  crewReadyNote: 'Medical crew ready · Auto-split hospitals if needed',
  hospitalDestination: 'Hospital Destination',
  confirmBookUnits: 'CONFIRM & DISPATCH',
  dispatchingFleet: 'DISPATCHING FLEET...',
  dispatchingUnitsPrefix: 'Dispatching units',
  callEmergencyAssistance: 'Call Emergency Helpline (108)',
  bedsWord: 'ICU beds',

  enRouteTitle: 'En Route',
  reroutedSub: 'AI Rerouted Around Closure',
  bypassingCongestionSub: 'Live Fastest Route',
  patientLocationPin: 'Patient Location',
  leg1Label: 'Pickup',
  leg2Label: 'Hospital',
  shareCopied: 'Live location & ETA copied for family.',
  shareReady: 'Trip code ready:',
  assignedDriver: 'Assigned Driver',
  privateFareTag: 'Private Fare',
  freeTag: 'Free ₹0',
  dispatchStatusLabel: 'Trip Progress',
  stepPickup: 'Dispatched',
  stepPickedUp: 'Patient On Board',
  stepHospital: 'Reached Hospital',
  icuLabel: 'ICU',
  generalLabel: 'General',
  callAmbulanceDriver: 'CALL DRIVER',
  shareEta: 'Share ETA',
  medInfo: 'Health Vault',
  sos108: 'SOS 108',
  hospitalReachedPayment: 'Arrived · View Fare & Complete →',
  previewRideSummary: 'View Fare & Payment Summary →',
  messageEmtTitle: 'Message EMT',
  liveSyncSub: 'Live Sync Active',
  chatPlaceholder: 'Share landmark or patient note...',

  hospitalTracker: 'Hospitals & ICU Beds',
  hospitalSub: 'Live Emergency Admissions',
  searchHospitalsPlaceholder: 'Search hospital or area...',
  liveHospitalBanner: 'Live beds matched to priority',
  recommendedHospitalsHeading: 'Nearby Hospitals',
  icuFullBadge: 'ICU FULL',
  limitedBedsBadge: 'LIMITED',
  highAvailBadge: 'AVAILABLE',
  icuBedsLabel: 'ICU Beds',
  generalBedsLabel: 'General Beds',
  patientInsuranceLabel: 'Insurance',
  selectedBedReserved: 'Selected · Bed will be reserved automatically',
  autoReserveNote: 'Selecting a hospital locks a bed & sends your docs early.',
  reservingBed: 'RESERVING BED...',
  confirmHospital: 'CONFIRM HOSPITAL',
  softLockActiveNote: 'Bed lock & early verification enabled',
  callEmergencyWard: 'Call Emergency Ward',

  healthVault: 'My Health Vault',
  healthVaultSub: 'Emergency ID & Documents',
  vaultSavedMsg: 'Health Vault saved & synced.',
  fileLimitMsg: 'File exceeds 5 MB limit.',
  verifiedCitizen: 'Verified Citizen',
  bloodGroupLabel: 'Blood Group',
  ageLabel: 'Age',
  iceLabel: 'Emergency Contact',
  qrBannerText: 'Let EMS scan your QR card to access critical records fast.',
  viewQrCard: 'View QR',
  identityDocsHeading: 'Identity Documents',
  medicalDocsHeading: 'Insurance & Medical Records',
  viewDocBtn: 'View',
  addNewDocPrompt: '+ Upload Document / Insurance (PDF, JPG · Max 5 MB)',
  updateProfile: 'SAVE HEALTH VAULT',
  emergencyIdTitle: 'JanRakshak Emergency ID',
  maskedRefLabel: 'Reference',
  detailsLabel: 'Details',
  coverAmountLabel: 'Cover Amount',
  hospitalStatusLabel: 'Status',
  closePreview: 'Close',

  rideSummary: 'Fare & Ride Summary',
  emergencyResponseTrip: 'Trip',
  freeRideBannerTitle: '100% Free Ride for Patient (₹0)',
  freeRideBannerSub: 'Government & Charitable ambulances are free for patients. Hospital settles the driver payout.',
  privateRideBannerTitle: 'Distance-Based Fare',
  privateRideBannerSub: '₹300 for the first 10 km, then per-km charge based on vehicle type.',
  verifiedEmtDriver: 'Verified EMT',
  pickupLabel: 'Pickup',
  dropOffLabel: 'Drop-off',
  publicCoverageLabel: 'Public / Charitable Coverage',
  hospitalDriverPayoutTitle: 'Hospital → Driver Payout',
  first10KmHospitalPays: 'First 10 km (Hospital pays driver)',
  after10KmCharge: 'After 10 km',
  totalDriverPayoutLabel: 'Total Driver Payout',
  patientPayableLabel: 'PATIENT PAYABLE',
  totalAmountPayable: 'TOTAL PAYABLE',
  selectPaymentMethod: 'Payment Method',
  payUpiTitle: 'UPI (GPay / PhonePe / BHIM)',
  payUpiSub: 'Instant direct transfer',
  payCashTitle: 'Cash to Driver',
  payCashSub: 'Pay verified fare on handoff',
  payCardTitle: 'Card / NetBanking',
  payCardSub: 'Digital receipt included',
  payWalletTitle: 'Health Wallet / Insurance',
  payWalletSub: 'Cashless pre-authorized',
  completingTrip: 'COMPLETING...',
  completeFreeTrip: 'COMPLETE FREE TRIP',
  payAndComplete: 'PAY & COMPLETE TRIP',
  fareFooterNote: 'Small Van: ₹12/km after 10 km · Large Van: ₹18/km after 10 km · Helpline: 108',

  offlineDirectory: 'Offline Directory',
  offlineSub: 'Pune · Saved on Device (20 Contacts)',
  offlineBanner: 'Works without internet · Direct call · Helpline 108',
  callNationalHelpline: 'CALL NATIONAL HELPLINE (108)',

  onDutyLabel: 'On Duty',
  operatorConsoleTitle: 'Operator Console',
  emsDutyPortal: 'EMS Duty Portal',
  stageUpdatedMsg: 'Trip stage updated.',
  dutyDeclinedMsg: 'Duty forwarded to next nearest unit & logged.',
  activeDispatchLabel: 'ACTIVE DISPATCH',
  dropLabel: 'Drop',
  estimatedTotalLabel: 'Estimated Total',
  callPatient: 'Call Patient',
  declineForward: 'Decline / Forward',
  tripStageTitle: 'Update Trip Stage',
  markPickedUp: 'Mark Patient Picked Up',
  arrivedAtHospital: 'Arrived at Hospital',
  standingByTitle: 'Standing By for Dispatch',
  standingBySub: 'Verified and visible on the Pune EMS network.',

  admissionsDesk: 'Admissions Desk',
  emergencyWardSub: 'Emergency Ward',
  realTimeSync: 'Live Sync',
  admissionsOfficer: 'Dr. Patel · Triage',
  incomingPatientLabel: 'INCOMING PATIENT',
  etaMinsLabel: 'ETA',
  reservedViaApp: 'Reserved via app',
  awayLabel: 'away',
  driverPayoutShort: 'Driver Payout',
  earlyVerification: 'Pre-Arrival Documents',
  earlyVerificationSub: 'Verify before arrival for cashless admission',
  approveIdentity: 'Approve',
  flagQuery: 'Flag',
  preAuthorizeCashless: 'Pre-Authorize',
  viewDetails: 'Details',
  preApproveCashless: 'Pre-Approve',
  viewPolicyPdf: 'Policy',
  acknowledge: 'Acknowledge',
  acknowledged: 'Acknowledged',
  bedReadinessTitle: 'Bed Readiness',
  bedReadinessCheck: 'Ventilator & monitor ready · Docs verified:',
  queueClearTitle: 'Queue Clear',
  queueClearSub: 'Incoming patient documents will appear here automatically.',
  admissionPreApproved: 'ADMISSION PRE-APPROVED',
  preApproveAdmission: 'PRE-APPROVE ADMISSION',
  contactIncomingEmt: 'Call Incoming EMT',

  adminCommandTitle: 'JanRakshak Command',
  adminCommandSub: 'Pune Autonomous EMS',
  liveSyncActive: 'Live Sync',
  reconnecting: 'Reconnecting',
  fleetReady: 'Fleet Ready',
  activeIncidents: 'Active',
  openIcuBeds: 'Open ICU',
  tabMap: 'Live Map',
  tabFleet: 'Fleet',
  tabBeds: 'Hospital Status',
  tabSimulation: 'Simulation',
  tabLogs: 'Logs',
  aiPriorityQueue: 'Priority Queue',
  activeCountWord: 'active',
  noActiveDispatches: 'No active dispatches right now.',
  unitsLabel: 'Units',
  fleetHeading: 'Ambulance Fleet',
  fleetSub: 'Government & Charitable: ₹0 for patients · Private: ₹300 (1st 10 km) + ₹12/₹18 per km after',
  totalUnits: 'Units',
  colUnitId: 'Unit ID',
  colPlate: 'Plate',
  colDriver: 'Driver',
  colOwnership: 'Ownership',
  colVehicleType: 'Vehicle Type',
  colCareTier: 'Care Tier',
  colZone: 'Zone',
  colState: 'State',
  colUidaiRef: 'UIDAI Ref',
  bedsBanner: 'Live view only. Available bed counts are updated by each Hospital inside the Hospital Panel.',
  softLockedLabel: 'Locked',
  icuBedsAvailLabel: 'ICU Beds',
  generalErBedsLabel: 'General Beds',
  capacityLabel: 'Total',
  insuranceAcceptLabel: 'Insurance Mode',
  simSandboxTitle: 'Simulation Sandbox (Admin Only)',
  simSandboxSub: 'Test road closures, surges, traffic spikes, and duty refusals in real time.',
  simRoadClosureTitle: 'Inject Road Closure',
  simRoadClosureSub: 'Add a blocked road pin and reroute active ambulances.',
  simSurgeTitle: 'Surge: +4 Patients',
  simSurgeSub: 'Trigger a multi-patient incident at Swargate Junction.',
  simTrafficTitle: 'Traffic Spike',
  simTrafficSub: 'Toggle 1.85x peak-hour ETA multiplier across Pune.',
  simRefusalTitle: 'Duty Refusal Test',
  simRefusalSub: 'Simulate an operator declining duty and auto-forward.',
  simResetBtn: 'Reset Baseline State',
  logsHeading: 'Compliance Ledger',
  logsSub: 'Timestamped log of dispatches, bed locks, verifications, and reroutes',
  entriesWord: 'entries',
  simExecutedSuffix: 'executed and synced live.',
  onWord: 'ON',
  offWord: 'OFF',

  paymentHistoryTitle: 'Payment History',
  paymentHistorySub: 'Pending & Paid Ambulance Trips',
  paymentHistoryBtn: 'Payments',
  filterAll: 'All',
  filterPending: 'Pending',
  filterPaid: 'Paid',
  paidBadge: 'Paid',
  pendingBadge: 'Pending',
  payNowBtn: 'Pay Now',
  noTripsFound: 'No trips found for this filter.',
  paymentLockedTitle: 'Payment Available After Arrival',
  paymentLockedSub: 'Fare summary and payment options will unlock automatically once the ambulance reaches the hospital.',
  paymentUnlocksOnArrival: 'Payment unlocks once ambulance reaches the hospital.',
  tripProgressLabel: 'Trip Progress',

  availabilityTitle: 'Auto-Dispatch Availability',
  availableForDispatch: 'Available',
  notAvailableOffDuty: 'Not Available',
  availabilityAutoNote: 'Online & eligible to receive the nearest automated patient dispatch.',
  availabilityOffNote: 'Off duty — automated dispatches will skip you and assign the next nearest unit.',
  availabilityBusyNote: 'Complete the active trip before changing your availability.',
  routeOptimizationTitle: 'Route Optimization to Hospital',
  routeOptimizationSub: 'Check live hazards and pick the best corridor',
  shortestRouteBadge: 'Shortest',
  clearRouteLabel: 'Clear Corridor',
  activeRouteBadge: 'Active',
  selectRouteBtn: 'Select Route',
  hazardConstruction: 'Construction',
  hazardHighTraffic: 'High Traffic',
  hazardClosedRoad: 'Closed Road',

  manageBedsTitle: 'Live Bed & Insurance Control',
  manageBedsSub: 'Updates sync immediately to Citizen & Admin views',
  payDriverBtn: 'Pay Driver',
  driverPaidBadge: 'Paid to Driver',
  payoutPendingBadge: 'Payment Pending',
  hospitalReadOnlyNote: 'Read-only · Managed by Hospital Desk',

  regionFilterLabel: 'Region',
  allRegions: 'All Regions',
  viewDetailsBtn: 'Details & Monitor',
  tripDetailsTitle: 'Trip Monitor Details',
  regionCasesEmpty: 'No trips in this region yet.',
  paymentStatusCol: 'Patient Payment',
  hospitalPayoutCol: 'Hospital → Driver',
  activeRouteLabel: 'Selected Route',

  cancelBookingLabel: 'Cancel Booking',
  remainingWord: 'remaining',
  cancellingBooking: 'Cancelling...',
  cancellationWindowClosed: 'Ambulance dispatched — cancellation window closed',
  autoDispatchedNotice: 'Smart Auto-Dispatch assigns the nearest available ambulance(s) automatically.',
};

const HI: Translations = {
  appName: 'जनरक्षक',
  brandSubtitle: 'आपातकालीन प्रतिक्रिया और एम्बुलेंस नेटवर्क',
  back: 'वापस',
  switchRole: 'भूमिका बदलें',
  close: 'बंद करें',
  save: 'सहेजें',
  cancel: 'रद्द करें',
  callNow: 'कॉल करें',
  loadingDispatch: 'जनरक्षक डिस्पैच से जुड़ रहे हैं...',
  serverUnreachable: 'डिस्पैच सर्वर से संपर्क नहीं हो पाया',
  serverUnreachableSub: 'कृपया कनेक्शन जांचें और पुनः प्रयास करें।',
  retryConnection: 'पुनः प्रयास करें',
  openOfflineDir: 'ऑफ़लाइन एम्बुलेंस निर्देशिका खोलें',
  km: 'किमी',
  min: 'मिनट',
  freeLabel: 'मुफ़्त',
  available: 'उपलब्ध',
  selected: 'चयनित',
  recommended: 'अनुशंसित',
  verified: 'सत्यापित',
  pending: 'लंबित',
  traffic: 'ट्रैफ़िक',
  liveMaps: 'लाइव मैप',
  puneGrid: 'पुणे ग्रिड',

  welcomeTitle: 'जनरक्षक में आपका स्वागत है',
  roleCitizen: 'नागरिक / रोगी',
  roleAdmin: 'प्रशासक / डिस्पैचर',
  roleHospital: 'अस्पताल / आपातकालीन डेस्क',
  roleAmbulance: 'एम्बुलेंस ऑपरेटर',
  offlineDirectoryBtn: 'ऑफ़लाइन एम्बुलेंस निर्देशिका (पुणे)',
  emergency108: 'आपातकाल? राष्ट्रीय हेल्पलाइन: 108',

  citizenSignInTitle: 'नागरिक साइन इन',
  citizenSignIn: 'नागरिक के रूप में साइन इन करें',
  citizenSignInSub: 'एक क्लिक में एम्बुलेंस बुक करें और लाइव ट्रैक करें।',
  mobileNumber: 'मोबाइल नंबर',
  mobilePlaceholder: '10 अंकों का मोबाइल नंबर दर्ज करें',
  invalidMobile: 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।',
  sendOtp: 'OTP भेजें और जारी रखें',
  keepSignedIn: 'मुझे साइन इन रखें',
  otpSentPrefix: 'OTP भेजा गया:',
  otpDemoHint: 'डेमो OTP उपयोग करें',
  otpLabel: '6 अंकों का OTP',
  invalidOtp: 'गलत OTP। डेमो OTP 123456 दर्ज करें।',
  verifyAndEnter: 'सत्यापित करें और आगे बढ़ें',
  changeMobile: 'मोबाइल नंबर बदलें',
  orContinueWith: 'या इसके साथ जारी रखें',
  continueGoogle: 'Google के साथ जारी रखें',
  voiceOtp: 'वॉइस OTP से जारी रखें',
  termsNoticePrefix: 'आगे बढ़कर आप हमारी',
  termsOfService: 'शर्तों',
  andWord: 'और',
  privacyPolicy: 'गोपनीयता नीति से सहमत होते हैं',

  operatorPortalTitle: 'एम्बुलेंस ऑपरेटर पोर्टल',
  signInTab: 'साइन इन',
  registerTab: 'पंजीकरण',
  ambulanceSignIn: 'एम्बुलेंस साइन इन',
  ambulanceSignInSub: 'सक्रिय ड्यूटी और रूट नेविगेशन देखें',
  registeredMobile: 'पंजीकृत मोबाइल नंबर',
  ambulanceIdLabel: 'एम्बुलेंस यूनिट',
  rememberDevice: 'इस डिवाइस पर याद रखें',
  signInToDuty: 'ड्यूटी पर साइन इन करें',
  newAmbulancePrompt: 'नई एम्बुलेंस?',
  registerNow: 'अभी पंजीकरण करें',
  ambulanceRegistration: 'एम्बुलेंस पंजीकरण',
  ambulanceRegistrationSub: 'UIDAI e-KYC से पहचान सत्यापित करें',
  driverNameLabel: 'ड्राइवर / EMT का नाम',
  driverNamePlaceholder: 'जैसे, रोहन पाटिल',
  mobileForOtp: 'मोबाइल नंबर',
  aadhaarUploadLabel: 'आधार कार्ड (आगे और पीछे)',
  aadhaarUploadPrompt: 'आधार फ़ोटो अपलोड करें',
  aadhaarUploadedPrefix: 'अपलोड हुआ:',
  aadhaarUploadHint: 'JPG या PNG · अधिकतम 5 MB',
  aadhaarSizeError: 'छवि का आकार 5 MB से कम होना चाहिए।',
  uidaiVerifiedBadge: 'UIDAI e-KYC सुरक्षित API सक्रिय',
  vehicleNumber: 'वाहन नंबर',
  serviceType: 'सेवा प्रकार',
  careTierLabel: 'केयर स्तर',
  baseZoneLabel: 'बेस ज़ोन',
  vehicleTypeLabel: 'वाहन प्रकार (पहले 10 किमी: ₹300 अस्पताल भुगतान)',
  vehicleTypeSmallOpt: '1. स्मॉल वैन — 10 किमी बाद ₹12/किमी',
  vehicleTypeLargeOpt: '2. लार्ज वैन — 10 किमी बाद ₹18/किमी',
  uidaiConsentText: 'मैं UIDAI e-KYC द्वारा आधार सत्यापन की अनुमति देता हूँ।',
  uidaiConsentError: 'कृपया पहले UIDAI e-KYC सत्यापन की अनुमति दें।',
  registerSubmit: 'पंजीकरण और सत्यापन करें',
  verifyingLabel: 'सत्यापन हो रहा है...',
  encryptedDispatchNote: 'सुरक्षित डिस्पैच · UIDAI अनुपालन',

  hospitalLoginTitle: 'अस्पताल लॉग इन',
  hospitalLoginSub: 'आपातकालीन और ट्रॉमा डेस्क',
  hospitalNameLabel: 'अस्पताल का नाम',
  loginIdLabel: 'लॉग इन आईडी',
  loginIdPlaceholder: 'लॉग इन आईडी दर्ज करें',
  passwordLabel: 'पासवर्ड',
  passwordPlaceholder: 'पासवर्ड दर्ज करें',
  logInBtn: 'लॉग इन करें',
  needHelpSupport: 'सहायता:',

  adminSignInTitle: 'प्रशासक साइन इन',
  adminLoginHeading: 'प्रशासक लॉग इन',
  adminLoginSub: 'डिस्पैच कमांड और नियंत्रण',
  adminIdLabel: 'प्रशासक आईडी',
  adminIdPlaceholder: 'प्रशासक आईडी दर्ज करें',
  loginToCommand: 'कमांड सेंटर में लॉग इन करें',
  technicalSupport: 'तकनीकी सहायता:',

  currentLocation: 'पिकअप स्थान',
  emergencyBanner: 'आपातकालीन एम्बुलेंस डिस्पैच • AI संचालित',
  searchPlaceholder: 'पिकअप स्थान खोजें...',
  useCurrentLocation: 'वर्तमान स्थान उपयोग करें',
  youAreHere: 'आप यहाँ हैं',
  requestTransport: 'एम्बुलेंस बुक करें',
  standardAmbulance: 'सामान्य',
  standardSub: 'BLS · ऑक्सीजन',
  advancedIcu: 'एडवांस्ड ICU',
  icuSub: 'ALS · वेंटिलेटर',
  vehicleTypeShort: 'वाहन प्रकार',
  first10KmRule: 'पहले 10 किमी: ₹300 (अस्पताल)',
  smallVanTitle: '1. स्मॉल वैन',
  largeVanTitle: '2. लार्ज वैन',
  after10KmRate: '/किमी (10 किमी बाद)',
  patientsLabel: 'रोगी',
  autoScales: 'ऑटो-स्केलिंग',
  autoScalesUnits: 'यूनिट आवंटित',
  selectCondition: 'स्थिति',
  quickestRoute: 'सबसे तेज़ AI मार्ग चुना गया',
  bookEmergency: 'अभी एम्बुलेंस बुक करें',
  reviewAndBookUnits: 'समीक्षा करें और बुक करें',
  dispatchingLabel: 'डिस्पैच हो रहा है...',
  nearestUnitEta: 'नज़दीकी एम्बुलेंस पहुँचने का समय',
  call108: '108 कॉल',
  hospitalBedsBtn: 'अस्पताल',
  bookAmbulanceHeader: 'मल्टी-रोगी डिस्पैच',
  selectPatientsSub: 'यूनिट और अस्पताल की पुष्टि करें',
  patientDetails: 'रोगी विवरण',
  numPatients: 'रोगियों की संख्या',
  smartAutoDispatch: 'स्मार्ट ऑटो-डिस्पैच',
  allocatedSummary: 'गंभीरता के अनुसार स्वतः आवंटित',
  emergencyTypePriority: 'आपातकालीन स्थिति',
  ambulanceFleet: 'आवंटित बेड़ा',
  multipleUnitsAssigned: 'कई यूनिट तैयार',
  crewReadyNote: 'मेडिकल टीम तैयार · आवश्यकता होने पर अस्पताल विभाजन',
  hospitalDestination: 'गंतव्य अस्पताल',
  confirmBookUnits: 'पुष्टि करें और भेजें',
  dispatchingFleet: 'एम्बुलेंस भेजी जा रही हैं...',
  dispatchingUnitsPrefix: 'यूनिट भेजी जा रही हैं',
  callEmergencyAssistance: 'आपातकालीन हेल्पलाइन कॉल करें (108)',
  bedsWord: 'ICU बेड',

  enRouteTitle: 'रास्ते में',
  reroutedSub: 'बंद रास्ते से AI डायवर्जन',
  bypassingCongestionSub: 'सबसे तेज़ लाइव मार्ग',
  patientLocationPin: 'रोगी स्थान',
  leg1Label: 'पिकअप',
  leg2Label: 'अस्पताल',
  shareCopied: 'लाइव लोकेशन और ETA कॉपी हो गया।',
  shareReady: 'ट्रिप कोड तैयार:',
  assignedDriver: 'नियुक्त ड्राइवर',
  privateFareTag: 'निजी किराया',
  freeTag: 'मुफ़्त ₹0',
  dispatchStatusLabel: 'यात्रा प्रगति',
  stepPickup: 'डिस्पैच हुई',
  stepPickedUp: 'रोगी सवार',
  stepHospital: 'अस्पताल पहुँचे',
  icuLabel: 'ICU',
  generalLabel: 'सामान्य',
  callAmbulanceDriver: 'ड्राइवर को कॉल करें',
  shareEta: 'ETA साझा करें',
  medInfo: 'हेल्थ वॉल्ट',
  sos108: 'SOS 108',
  hospitalReachedPayment: 'पहुँच गए • किराया देखें और पूर्ण करें →',
  previewRideSummary: 'किराया और भुगतान सारांश देखें →',
  messageEmtTitle: 'EMT को संदेश भेजें',
  liveSyncSub: 'लाइव सिंक सक्रिय',
  chatPlaceholder: 'लैंडमार्क या रोगी नोट लिखें...',

  hospitalTracker: 'अस्पताल और ICU बेड',
  hospitalSub: 'लाइव आपातकालीन प्रवेश',
  searchHospitalsPlaceholder: 'अस्पताल या क्षेत्र खोजें...',
  liveHospitalBanner: 'प्राथमिकता के अनुसार लाइव बेड',
  recommendedHospitalsHeading: 'नज़दीकी अस्पताल',
  icuFullBadge: 'ICU भरा है',
  limitedBedsBadge: 'सीमित',
  highAvailBadge: 'उपलब्ध',
  icuBedsLabel: 'ICU बेड',
  generalBedsLabel: 'सामान्य बेड',
  patientInsuranceLabel: 'बीमा',
  selectedBedReserved: 'चयनित · बेड स्वतः आरक्षित होगा',
  autoReserveNote: 'अस्पताल चुनते ही बेड लॉक होगा और दस्तावेज़ भेजे जाएँगे।',
  reservingBed: 'बेड आरक्षित हो रहा है...',
  confirmHospital: 'अस्पताल की पुष्टि करें',
  softLockActiveNote: 'बेड लॉक और पूर्व सत्यापन सक्रिय',
  callEmergencyWard: 'इमरजेंसी वार्ड कॉल करें',

  healthVault: 'मेरा हेल्थ वॉल्ट',
  healthVaultSub: 'आपातकालीन आईडी और दस्तावेज़',
  vaultSavedMsg: 'हेल्थ वॉल्ट सहेजा गया।',
  fileLimitMsg: 'फ़ाइल 5 MB से बड़ी है।',
  verifiedCitizen: 'सत्यापित नागरिक',
  bloodGroupLabel: 'रक्त समूह',
  ageLabel: 'उम्र',
  iceLabel: 'आपातकालीन संपर्क',
  qrBannerText: 'त्वरित जानकारी के लिए EMS को यह QR कोड स्कैन करने दें।',
  viewQrCard: 'QR देखें',
  identityDocsHeading: 'पहचान दस्तावेज़',
  medicalDocsHeading: 'बीमा और मेडिकल रिकॉर्ड',
  viewDocBtn: 'देखें',
  addNewDocPrompt: '+ नया दस्तावेज़ / बीमा जोड़ें (PDF, JPG · अधिकतम 5 MB)',
  updateProfile: 'हेल्थ वॉल्ट सहेजें',
  emergencyIdTitle: 'जनरक्षक आपातकालीन आईडी',
  maskedRefLabel: 'संदर्भ',
  detailsLabel: 'विवरण',
  coverAmountLabel: 'कवर राशि',
  hospitalStatusLabel: 'स्थिति',
  closePreview: 'बंद करें',

  rideSummary: 'किराया और यात्रा सारांश',
  emergencyResponseTrip: 'यात्रा',
  freeRideBannerTitle: 'रोगी के लिए 100% मुफ़्त (₹0)',
  freeRideBannerSub: 'सरकारी और धर्मार्थ एम्बुलेंस रोगी के लिए मुफ़्त हैं। अस्पताल ड्राइवर का भुगतान करता है।',
  privateRideBannerTitle: 'दूरी-आधारित किराया',
  privateRideBannerSub: 'पहले 10 किमी ₹300, उसके बाद वाहन प्रकार के अनुसार प्रति किमी शुल्क।',
  verifiedEmtDriver: 'सत्यापित EMT',
  pickupLabel: 'पिकअप',
  dropOffLabel: 'ड्रॉप-ऑफ़',
  publicCoverageLabel: 'सार्वजनिक / धर्मार्थ कवरेज',
  hospitalDriverPayoutTitle: 'अस्पताल → ड्राइवर भुगतान',
  first10KmHospitalPays: 'पहले 10 किमी (अस्पताल भुगतान)',
  after10KmCharge: '10 किमी के बाद',
  totalDriverPayoutLabel: 'कुल ड्राइवर भुगतान',
  patientPayableLabel: 'रोगी देय राशि',
  totalAmountPayable: 'कुल देय राशि',
  selectPaymentMethod: 'भुगतान का तरीका',
  payUpiTitle: 'UPI (GPay / PhonePe / BHIM)',
  payUpiSub: 'तुरंत सीधा भुगतान',
  payCashTitle: 'ड्राइवर को नकद',
  payCashSub: 'पहुँचने पर नकद भुगतान',
  payCardTitle: 'कार्ड / नेटबैंकिंग',
  payCardSub: 'डिजिटल रसीद शामिल',
  payWalletTitle: 'हेल्थ वॉलेट / बीमा',
  payWalletSub: 'कैशलेस पूर्व-स्वीकृत',
  completingTrip: 'पूर्ण हो रहा है...',
  completeFreeTrip: 'मुफ़्त यात्रा पूर्ण करें',
  payAndComplete: 'भुगतान करें और पूर्ण करें',
  fareFooterNote: 'स्मॉल वैन: 10 किमी बाद ₹12/किमी · लार्ज वैन: 10 किमी बाद ₹18/किमी · हेल्पलाइन: 108',

  offlineDirectory: 'ऑफ़लाइन निर्देशिका',
  offlineSub: 'पुणे · डिवाइस पर सहेजा गया (20 संपर्क)',
  offlineBanner: 'बिना इंटरनेट कार्य करता है · सीधी कॉल · हेल्पलाइन 108',
  callNationalHelpline: 'राष्ट्रीय हेल्पलाइन कॉल करें (108)',

  onDutyLabel: 'ड्यूटी पर',
  operatorConsoleTitle: 'ऑपरेटर कंसोल',
  emsDutyPortal: 'EMS ड्यूटी पोर्टल',
  stageUpdatedMsg: 'यात्रा चरण अपडेट हो गया।',
  dutyDeclinedMsg: 'ड्यूटी अगली नज़दीकी यूनिट को भेज दी गई।',
  activeDispatchLabel: 'सक्रिय डिस्पैच',
  dropLabel: 'ड्रॉप',
  estimatedTotalLabel: 'अनुमानित कुल',
  callPatient: 'रोगी को कॉल करें',
  declineForward: 'अस्वीकार / आगे भेजें',
  tripStageTitle: 'यात्रा चरण अपडेट करें',
  markPickedUp: 'रोगी पिकअप हो गया',
  arrivedAtHospital: 'अस्पताल पहुँच गए',
  standingByTitle: 'डिस्पैच की प्रतीक्षा में',
  standingBySub: 'आप पुणे EMS नेटवर्क पर सत्यापित और सक्रिय हैं।',

  admissionsDesk: 'प्रवेश डेस्क',
  emergencyWardSub: 'इमरजेंसी वार्ड',
  realTimeSync: 'लाइव सिंक',
  admissionsOfficer: 'डॉ. पटेल · ट्राइएज',
  incomingPatientLabel: 'आने वाला रोगी',
  etaMinsLabel: 'ETA',
  reservedViaApp: 'ऐप से आरक्षित',
  awayLabel: 'दूर',
  driverPayoutShort: 'ड्राइवर भुगतान',
  earlyVerification: 'पूर्व-आगमन दस्तावेज़',
  earlyVerificationSub: 'कैशलेस प्रवेश के लिए आगमन से पहले सत्यापित करें',
  approveIdentity: 'स्वीकृत',
  flagQuery: 'आपत्ति',
  preAuthorizeCashless: 'पूर्व-स्वीकृति',
  viewDetails: 'विवरण',
  preApproveCashless: 'पूर्व-मंजूर',
  viewPolicyPdf: 'पॉलिसी',
  acknowledge: 'स्वीकार करें',
  acknowledged: 'स्वीकृत',
  bedReadinessTitle: 'बेड तैयारी',
  bedReadinessCheck: 'वेंटिलेटर और मॉनिटर तैयार · सत्यापित दस्तावेज़:',
  queueClearTitle: 'कतार साफ़ है',
  queueClearSub: 'आने वाले रोगी के दस्तावेज़ यहाँ स्वतः दिखाई देंगे।',
  admissionPreApproved: 'प्रवेश पूर्व-स्वीकृत',
  preApproveAdmission: 'प्रवेश पूर्व-स्वीकृत करें',
  contactIncomingEmt: 'EMT को कॉल करें',

  adminCommandTitle: 'जनरक्षक कमांड',
  adminCommandSub: 'पुणे स्वायत्त EMS',
  liveSyncActive: 'लाइव सिंक',
  reconnecting: 'पुनः जुड़ रहा है',
  fleetReady: 'उपलब्ध बेड़ा',
  activeIncidents: 'सक्रिय',
  openIcuBeds: 'खाली ICU',
  tabMap: 'लाइव मैप',
  tabFleet: 'बेड़ा',
  tabBeds: 'अस्पताल स्थिति',
  tabSimulation: 'सिमुलेशन',
  tabLogs: 'लॉग्स',
  aiPriorityQueue: 'प्राथमिकता कतार',
  activeCountWord: 'सक्रिय',
  noActiveDispatches: 'अभी कोई सक्रिय डिस्पैच नहीं है।',
  unitsLabel: 'यूनिट्स',
  fleetHeading: 'एम्बुलेंस बेड़ा',
  fleetSub: 'सरकारी/धर्मार्थ: रोगी हेतु ₹0 · निजी: पहले 10 किमी ₹300 + ₹12/₹18 प्रति किमी',
  totalUnits: 'यूनिट',
  colUnitId: 'यूनिट आईडी',
  colPlate: 'नंबर प्लेट',
  colDriver: 'ड्राइवर',
  colOwnership: 'श्रेणी',
  colVehicleType: 'वाहन प्रकार',
  colCareTier: 'केयर स्तर',
  colZone: 'ज़ोन',
  colState: 'स्थिति',
  colUidaiRef: 'UIDAI संदर्भ',
  bedsBanner: 'केवल देखने के लिए। उपलब्ध बेड संख्या अस्पताल पैनल से अपडेट की जाती है।',
  softLockedLabel: 'लॉक्ड',
  icuBedsAvailLabel: 'ICU बेड',
  generalErBedsLabel: 'सामान्य बेड',
  capacityLabel: 'कुल',
  insuranceAcceptLabel: 'बीमा मोड',
  simSandboxTitle: 'सिमुलेशन सैंडबॉक्स (केवल प्रशासक)',
  simSandboxSub: 'बंद सड़क, ट्रैफ़िक, भीड़ और ड्यूटी अस्वीकृति का रियल-टाइम परीक्षण करें।',
  simRoadClosureTitle: 'बंद सड़क जोड़ें',
  simRoadClosureSub: 'सक्रिय एम्बुलेंस के लिए नया वैकल्पिक मार्ग बनाएं।',
  simSurgeTitle: 'भीड़: +4 रोगी',
  simSurgeSub: 'स्वारगेट जंक्शन पर मल्टी-रोगी घटना ट्रिगर करें।',
  simTrafficTitle: 'ट्रैफ़िक स्पाइक',
  simTrafficSub: 'पुणे में 1.85x पीक-आवर ETA लागू/बंद करें।',
  simRefusalTitle: 'ड्यूटी अस्वीकृति परीक्षण',
  simRefusalSub: 'ड्यूटी अस्वीकार होने पर अगली यूनिट को स्वतः भेजें।',
  simResetBtn: 'मूल स्थिति पर रीसेट करें',
  logsHeading: 'अनुपालन लॉग',
  logsSub: 'डिस्पैच, बेड लॉक, सत्यापन और डायवर्जन का समय-अंकित रिकॉर्ड',
  entriesWord: 'प्रविष्टियाँ',
  simExecutedSuffix: 'लागू और लाइव सिंक हुआ।',
  onWord: 'चालू',
  offWord: 'बंद',

  paymentHistoryTitle: 'भुगतान इतिहास',
  paymentHistorySub: 'लंबित और भुगतान की गई यात्राएँ',
  paymentHistoryBtn: 'भुगतान',
  filterAll: 'सभी',
  filterPending: 'लंबित',
  filterPaid: 'भुगतान किया',
  paidBadge: 'भुगतान हो गया',
  pendingBadge: 'लंबित',
  payNowBtn: 'अभी भुगतान करें',
  noTripsFound: 'इस फ़िल्टर में कोई यात्रा नहीं मिली।',
  paymentLockedTitle: 'अस्पताल पहुँचने पर भुगतान खुलेगा',
  paymentLockedSub: 'एम्बुलेंस के अस्पताल पहुँचते ही किराया सारांश और भुगतान विकल्प उपलब्ध होंगे।',
  paymentUnlocksOnArrival: 'अस्पताल पहुँचने पर भुगतान विकल्प खुलेंगे।',
  tripProgressLabel: 'यात्रा प्रगति',

  availabilityTitle: 'ऑटो-डिस्पैच उपलब्धता',
  availableForDispatch: 'उपलब्ध',
  notAvailableOffDuty: 'अनुपलब्ध',
  availabilityAutoNote: 'ऑनलाइन · सबसे नज़दीकी रोगी स्वतः आपको मिलेंगे।',
  availabilityOffNote: 'ऑफ़ ड्यूटी · रोगी अगली नज़दीकी उपलब्ध एम्बुलेंस को मिलेंगे।',
  availabilityBusyNote: 'उपलब्धता बदलने से पहले चालू यात्रा पूर्ण करें।',
  routeOptimizationTitle: 'अस्पताल के लिए मार्ग चयन',
  routeOptimizationSub: 'सड़क की स्थिति देखें और सबसे सही मार्ग चुनें',
  shortestRouteBadge: 'सबसे छोटा',
  clearRouteLabel: 'साफ़ मार्ग',
  activeRouteBadge: 'सक्रिय',
  selectRouteBtn: 'मार्ग चुनें',
  hazardConstruction: 'निर्माण कार्य',
  hazardHighTraffic: 'भारी ट्रैफ़िक',
  hazardClosedRoad: 'सड़क बंद',

  manageBedsTitle: 'लाइव बेड और बीमा नियंत्रण',
  manageBedsSub: 'बदलाव तुरंत नागरिक और एडमिन स्क्रीन पर दिखते हैं',
  payDriverBtn: 'ड्राइवर को भुगतान करें',
  driverPaidBadge: 'ड्राइवर को भुगतान हो गया',
  payoutPendingBadge: 'भुगतान लंबित',
  hospitalReadOnlyNote: 'केवल पठन · अस्पताल डेस्क द्वारा प्रबंधित',

  regionFilterLabel: 'क्षेत्र',
  allRegions: 'सभी क्षेत्र',
  viewDetailsBtn: 'विवरण और मॉनिटर',
  tripDetailsTitle: 'यात्रा निगरानी विवरण',
  regionCasesEmpty: 'इस क्षेत्र में अभी कोई केस नहीं है।',
  paymentStatusCol: 'रोगी भुगतान',
  hospitalPayoutCol: 'अस्पताल → ड्राइवर',
  activeRouteLabel: 'चयनित मार्ग',

  cancelBookingLabel: 'बुकिंग रद्द करें',
  remainingWord: 'शेष',
  cancellingBooking: 'रद्द हो रहा है...',
  cancellationWindowClosed: 'एम्बुलेंस डिस्पैच हो चुकी है — रद्दीकरण समय समाप्त',
  autoDispatchedNotice: 'स्मार्ट ऑटो-डिस्पैच स्वतः नज़दीकी उपलब्ध एम्बुलेंस आवंटित करता है।',
};

const MR: Translations = {
  appName: 'जनरक्षक',
  brandSubtitle: 'आपत्कालीन प्रतिसाद आणि रुग्णवाहिका नेटवर्क',
  back: 'मागे',
  switchRole: 'भूमिका बदला',
  close: 'बंद करा',
  save: 'जतन करा',
  cancel: 'रद्द करा',
  callNow: 'कॉल करा',
  loadingDispatch: 'जनरक्षक डिस्पॅचशी जोडत आहे...',
  serverUnreachable: 'डिस्पॅच सर्व्हरशी संपर्क होऊ शकला नाही',
  serverUnreachableSub: 'कृपया इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.',
  retryConnection: 'पुन्हा प्रयत्न करा',
  openOfflineDir: 'ऑफलाइन रुग्णवाहिका निर्देशिका उघडा',
  km: 'किमी',
  min: 'मिनिटे',
  freeLabel: 'मोफत',
  available: 'उपलब्ध',
  selected: 'निवडलेले',
  recommended: 'शिफारस केलेले',
  verified: 'सत्यापित',
  pending: 'प्रलंबित',
  traffic: 'वाहतूक',
  liveMaps: 'लाइव्ह मॅप',
  puneGrid: 'पुणे ग्रिड',

  welcomeTitle: 'जनरक्षकमध्ये आपले स्वागत आहे',
  roleCitizen: 'नागरिक / रुग्ण',
  roleAdmin: 'प्रशासक / डिस्पॅचर',
  roleHospital: 'रुग्णालय / आपत्कालीन कक्ष',
  roleAmbulance: 'रुग्णवाहिका ऑपरेटर',
  offlineDirectoryBtn: 'ऑफलाइन रुग्णवाहिका निर्देशिका (पुणे)',
  emergency108: 'आपत्कालीन स्थिती? राष्ट्रीय हेल्पलाइन: 108',

  citizenSignInTitle: 'नागरिक साइन इन',
  citizenSignIn: 'नागरिक म्हणून साइन इन करा',
  citizenSignInSub: 'एका क्लिकमध्ये रुग्णवाहिका बुक करा आणि लाइव्ह ट्रॅक करा.',
  mobileNumber: 'मोबाईल नंबर',
  mobilePlaceholder: '10 अंकी मोबाईल नंबर टाका',
  invalidMobile: 'कृपया वैध 10 अंकी मोबाईल नंबर टाका.',
  sendOtp: 'OTP पाठवा आणि पुढे जा',
  keepSignedIn: 'मला साइन इन ठेवा',
  otpSentPrefix: 'OTP पाठवला:',
  otpDemoHint: 'डेमो OTP वापरा',
  otpLabel: '6 अंकी OTP',
  invalidOtp: 'चुकीचा OTP. डेमो OTP 123456 वापरा.',
  verifyAndEnter: 'पडताळणी करून पुढे जा',
  changeMobile: 'मोबाईल नंबर बदला',
  orContinueWith: 'किंवा यासह पुढे जा',
  continueGoogle: 'Google सह पुढे जा',
  voiceOtp: 'व्हॉईस OTP सह पुढे जा',
  termsNoticePrefix: 'पुढे जाऊन तुम्ही आमच्या',
  termsOfService: 'अटी',
  andWord: 'आणि',
  privacyPolicy: 'गोपनीयता धोरणाशी सहमत आहात',

  operatorPortalTitle: 'रुग्णवाहिका ऑपरेटर पोर्टल',
  signInTab: 'साइन इन',
  registerTab: 'नोंदणी',
  ambulanceSignIn: 'रुग्णवाहिका साइन इन',
  ambulanceSignInSub: 'सक्रिय ड्युटी आणि मार्ग नेव्हिगेशन पहा',
  registeredMobile: 'नोंदणीकृत मोबाईल नंबर',
  ambulanceIdLabel: 'रुग्णवाहिका युनिट',
  rememberDevice: 'या डिव्हाइसवर लक्षात ठेवा',
  signInToDuty: 'ड्युटीवर साइन इन करा',
  newAmbulancePrompt: 'नवीन रुग्णवाहिका?',
  registerNow: 'आत्ता नोंदणी करा',
  ambulanceRegistration: 'रुग्णवाहिका नोंदणी',
  ambulanceRegistrationSub: 'UIDAI e-KYC द्वारे ओळख सत्यापित करा',
  driverNameLabel: 'ड्रायव्हर / EMT चे नाव',
  driverNamePlaceholder: 'उदा. रोहन पाटील',
  mobileForOtp: 'मोबाईल नंबर',
  aadhaarUploadLabel: 'आधार कार्ड (पुढील व मागील बाजू)',
  aadhaarUploadPrompt: 'आधार फोटो अपलोड करा',
  aadhaarUploadedPrefix: 'अपलोड झाले:',
  aadhaarUploadHint: 'JPG किंवा PNG · कमाल 5 MB',
  aadhaarSizeError: 'प्रतिमा 5 MB पेक्षा लहान असावी.',
  uidaiVerifiedBadge: 'UIDAI e-KYC सुरक्षित API सक्रिय',
  vehicleNumber: 'वाहन क्रमांक',
  serviceType: 'सेवा प्रकार',
  careTierLabel: 'केअर स्तर',
  baseZoneLabel: 'बेस झोन',
  vehicleTypeLabel: 'वाहन प्रकार (पहिले 10 किमी: ₹300 रुग्णालय देयक)',
  vehicleTypeSmallOpt: '1. स्मॉल व्हॅन — 10 किमी नंतर ₹12/किमी',
  vehicleTypeLargeOpt: '2. लार्ज व्हॅन — 10 किमी नंतर ₹18/किमी',
  uidaiConsentText: 'मी UIDAI e-KYC द्वारे आधार पडताळणीस परवानगी देतो.',
  uidaiConsentError: 'कृपया आधी UIDAI e-KYC पडताळणीस परवानगी द्या.',
  registerSubmit: 'नोंदणी व पडताळणी करा',
  verifyingLabel: 'पडताळणी सुरू आहे...',
  encryptedDispatchNote: 'सुरक्षित डिस्पॅच · UIDAI अनुरूप',

  hospitalLoginTitle: 'रुग्णालय लॉग इन',
  hospitalLoginSub: 'आपत्कालीन व ट्रॉमा कक्ष',
  hospitalNameLabel: 'रुग्णालयाचे नाव',
  loginIdLabel: 'लॉग इन आयडी',
  loginIdPlaceholder: 'लॉग इन आयडी टाका',
  passwordLabel: 'पासवर्ड',
  passwordPlaceholder: 'पासवर्ड टाका',
  logInBtn: 'लॉग इन करा',
  needHelpSupport: 'मदत:',

  adminSignInTitle: 'प्रशासक साइन इन',
  adminLoginHeading: 'प्रशासक लॉग इन',
  adminLoginSub: 'डिस्पॅच कमांड आणि नियंत्रण',
  adminIdLabel: 'प्रशासक आयडी',
  adminIdPlaceholder: 'प्रशासक आयडी टाका',
  loginToCommand: 'कमांड सेंटरमध्ये लॉग इन करा',
  technicalSupport: 'तांत्रिक सहाय्य:',

  currentLocation: 'पिकअप ठिकाण',
  emergencyBanner: 'आपत्कालीन रुग्णवाहिका सेवा • AI संचालित',
  searchPlaceholder: 'पिकअप ठिकाण शोधा...',
  useCurrentLocation: 'सध्याचे स्थान वापरा',
  youAreHere: 'तुम्ही येथे आहात',
  requestTransport: 'रुग्णवाहिका बुक करा',
  standardAmbulance: 'सामान्य',
  standardSub: 'BLS · ऑक्सिजन',
  advancedIcu: 'प्रगत ICU',
  icuSub: 'ALS · व्हेंटिलेटर',
  vehicleTypeShort: 'वाहन प्रकार',
  first10KmRule: 'पहिले 10 किमी: ₹300 (रुग्णालय)',
  smallVanTitle: '1. स्मॉल व्हॅन',
  largeVanTitle: '2. लार्ज व्हॅन',
  after10KmRate: '/किमी (10 किमी नंतर)',
  patientsLabel: 'रुग्ण',
  autoScales: 'ऑटो-स्केलिंग',
  autoScalesUnits: 'युनिट्स नियुक्त',
  selectCondition: 'परिस्थिती',
  quickestRoute: 'सर्वात जलद AI मार्ग निवडला',
  bookEmergency: 'आत्ता रुग्णवाहिका बुक करा',
  reviewAndBookUnits: 'तपासा आणि बुक करा',
  dispatchingLabel: 'पाठवत आहे...',
  nearestUnitEta: 'जवळची रुग्णवाहिका पोहोचण्याची वेळ',
  call108: '108 कॉल',
  hospitalBedsBtn: 'रुग्णालये',
  bookAmbulanceHeader: 'बहु-रुग्ण डिस्पॅच',
  selectPatientsSub: 'युनिट्स व रुग्णालय निश्चित करा',
  patientDetails: 'रुग्ण तपशील',
  numPatients: 'रुग्णांची संख्या',
  smartAutoDispatch: 'स्मार्ट ऑटो-डिस्पॅच',
  allocatedSummary: 'तीव्रतेनुसार आपोआप नियुक्त',
  emergencyTypePriority: 'आपत्कालीन परिस्थिती',
  ambulanceFleet: 'नियुक्त ताफा',
  multipleUnitsAssigned: 'एकाधिक युनिट्स तयार',
  crewReadyNote: 'वैद्यकीय पथक सज्ज · गरज असल्यास रुग्णालय विभागणी',
  hospitalDestination: 'गंतव्य रुग्णालय',
  confirmBookUnits: 'निश्चित करा व पाठवा',
  dispatchingFleet: 'रुग्णवाहिका पाठवत आहे...',
  dispatchingUnitsPrefix: 'पाठवत असलेली युनिट्स',
  callEmergencyAssistance: 'आपत्कालीन हेल्पलाइन कॉल करा (108)',
  bedsWord: 'ICU बेड',

  enRouteTitle: 'मार्गावर',
  reroutedSub: 'बंद रस्त्यावरून AI पर्यायी मार्ग',
  bypassingCongestionSub: 'सर्वात जलद लाइव्ह मार्ग',
  patientLocationPin: 'रुग्ण ठिकाण',
  leg1Label: 'पिकअप',
  leg2Label: 'रुग्णालय',
  shareCopied: 'लाइव्ह लोकेशन आणि ETA कॉपी झाले.',
  shareReady: 'ट्रिप कोड तयार:',
  assignedDriver: 'नियुक्त ड्रायव्हर',
  privateFareTag: 'खाजगी भाडे',
  freeTag: 'मोफत ₹0',
  dispatchStatusLabel: 'प्रवास प्रगती',
  stepPickup: 'डिस्पॅच झाली',
  stepPickedUp: 'रुग्ण बसले',
  stepHospital: 'रुग्णालयात पोहोचले',
  icuLabel: 'ICU',
  generalLabel: 'सामान्य',
  callAmbulanceDriver: 'ड्रायव्हरला कॉल करा',
  shareEta: 'ETA शेअर करा',
  medInfo: 'हेल्थ व्हॉल्ट',
  sos108: 'SOS 108',
  hospitalReachedPayment: 'पोहोचलो • भाडे पहा व पूर्ण करा →',
  previewRideSummary: 'भाडे आणि पेमेंट तपशील पहा →',
  messageEmtTitle: 'EMT ला संदेश पाठवा',
  liveSyncSub: 'लाइव्ह सिंक सुरू',
  chatPlaceholder: 'खूण किंवा रुग्णाची नोंद लिहा...',

  hospitalTracker: 'रुग्णालये आणि ICU बेड',
  hospitalSub: 'लाइव्ह आपत्कालीन प्रवेश',
  searchHospitalsPlaceholder: 'रुग्णालय किंवा परिसर शोधा...',
  liveHospitalBanner: 'प्राधान्यानुसार लाइव्ह बेड',
  recommendedHospitalsHeading: 'जवळची रुग्णालये',
  icuFullBadge: 'ICU पूर्ण',
  limitedBedsBadge: 'मर्यादित',
  highAvailBadge: 'उपलब्ध',
  icuBedsLabel: 'ICU बेड',
  generalBedsLabel: 'सामान्य बेड',
  patientInsuranceLabel: 'विमा',
  selectedBedReserved: 'निवडले · बेड आपोआप राखीव होईल',
  autoReserveNote: 'रुग्णालय निवडल्यावर बेड लॉक होतो व कागदपत्रे आधीच पाठवली जातात.',
  reservingBed: 'बेड राखीव होत आहे...',
  confirmHospital: 'रुग्णालय निश्चित करा',
  softLockActiveNote: 'बेड लॉक व पूर्व पडताळणी सुरू',
  callEmergencyWard: 'आपत्कालीन विभागाला कॉल करा',

  healthVault: 'माझे हेल्थ व्हॉल्ट',
  healthVaultSub: 'आपत्कालीन आयडी आणि कागदपत्रे',
  vaultSavedMsg: 'हेल्थ व्हॉल्ट जतन केले.',
  fileLimitMsg: 'फाइल 5 MB पेक्षा मोठी आहे.',
  verifiedCitizen: 'सत्यापित नागरिक',
  bloodGroupLabel: 'रक्तगट',
  ageLabel: 'वय',
  iceLabel: 'आपत्कालीन संपर्क',
  qrBannerText: 'जलद माहितीसाठी EMS ला हा QR कोड स्कॅन करू द्या.',
  viewQrCard: 'QR पहा',
  identityDocsHeading: 'ओळख कागदपत्रे',
  medicalDocsHeading: 'विमा आणि वैद्यकीय नोंदी',
  viewDocBtn: 'पहा',
  addNewDocPrompt: '+ नवीन कागदपत्र / विमा जोडा (PDF, JPG · कमाल 5 MB)',
  updateProfile: 'हेल्थ व्हॉल्ट जतन करा',
  emergencyIdTitle: 'जनरक्षक आपत्कालीन आयडी',
  maskedRefLabel: 'संदर्भ',
  detailsLabel: 'तपशील',
  coverAmountLabel: 'कव्हर रक्कम',
  hospitalStatusLabel: 'स्थिती',
  closePreview: 'बंद करा',

  rideSummary: 'भाडे आणि प्रवास तपशील',
  emergencyResponseTrip: 'प्रवास',
  freeRideBannerTitle: 'रुग्णासाठी 100% मोफत (₹0)',
  freeRideBannerSub: 'सरकारी व धर्मदाय रुग्णवाहिका रुग्णासाठी मोफत आहेत. रुग्णालय ड्रायव्हरचे पेमेंट करते.',
  privateRideBannerTitle: 'अंतरानुसार भाडे',
  privateRideBannerSub: 'पहिले 10 किमी ₹300, नंतर वाहन प्रकारानुसार प्रति किमी दर.',
  verifiedEmtDriver: 'सत्यापित EMT',
  pickupLabel: 'पिकअप',
  dropOffLabel: 'ड्रॉप-ऑफ',
  publicCoverageLabel: 'सार्वजनिक / धर्मदाय कव्हरेज',
  hospitalDriverPayoutTitle: 'रुग्णालय → ड्रायव्हर देयक',
  first10KmHospitalPays: 'पहिले 10 किमी (रुग्णालय देयक)',
  after10KmCharge: '10 किमी नंतर',
  totalDriverPayoutLabel: 'एकूण ड्रायव्हर देयक',
  patientPayableLabel: 'रुग्ण देय रक्कम',
  totalAmountPayable: 'एकूण देय रक्कम',
  selectPaymentMethod: 'पेमेंट पद्धत',
  payUpiTitle: 'UPI (GPay / PhonePe / BHIM)',
  payUpiSub: 'त्वरित थेट पेमेंट',
  payCashTitle: 'ड्रायव्हरला रोख',
  payCashSub: 'पोहोचल्यावर रोख रक्कम द्या',
  payCardTitle: 'कार्ड / नेटबँकिंग',
  payCardSub: 'डिजिटल पावतीसह',
  payWalletTitle: 'हेल्थ वॉलेट / विमा',
  payWalletSub: 'कॅशलेस पूर्व-मंजूर',
  completingTrip: 'पूर्ण होत आहे...',
  completeFreeTrip: 'मोफत प्रवास पूर्ण करा',
  payAndComplete: 'पेमेंट करून पूर्ण करा',
  fareFooterNote: 'स्मॉल व्हॅन: 10 किमी नंतर ₹12/किमी · लार्ज व्हॅन: 10 किमी नंतर ₹18/किमी · हेल्पलाइन: 108',

  offlineDirectory: 'ऑफलाइन निर्देशिका',
  offlineSub: 'पुणे · डिव्हाइसवर जतन (20 संपर्क)',
  offlineBanner: 'इंटरनेटशिवाय चालते · थेट कॉल · हेल्पलाइन 108',
  callNationalHelpline: 'राष्ट्रीय हेल्पलाइन कॉल करा (108)',

  onDutyLabel: 'ड्युटीवर',
  operatorConsoleTitle: 'ऑपरेटर कन्सोल',
  emsDutyPortal: 'EMS ड्युटी पोर्टल',
  stageUpdatedMsg: 'प्रवास टप्पा अद्यतनित झाला.',
  dutyDeclinedMsg: 'ड्युटी पुढील जवळच्या युनिटला पाठवली.',
  activeDispatchLabel: 'सक्रिय डिस्पॅच',
  dropLabel: 'ड्रॉप',
  estimatedTotalLabel: 'अंदाजे एकूण',
  callPatient: 'रुग्णाला कॉल करा',
  declineForward: 'नाकारा / पुढे पाठवा',
  tripStageTitle: 'प्रवास टप्पा अद्यतनित करा',
  markPickedUp: 'रुग्ण पिकअप झाले',
  arrivedAtHospital: 'रुग्णालयात पोहोचलो',
  standingByTitle: 'डिस्पॅचची प्रतीक्षा सुरू',
  standingBySub: 'तुम्ही पुणे EMS नेटवर्कवर सत्यापित व सक्रिय आहात.',

  admissionsDesk: 'प्रवेश कक्ष',
  emergencyWardSub: 'आपत्कालीन विभाग',
  realTimeSync: 'लाइव्ह सिंक',
  admissionsOfficer: 'डॉ. पाटील · ट्रायएज',
  incomingPatientLabel: 'येणारा रुग्ण',
  etaMinsLabel: 'ETA',
  reservedViaApp: 'अॅपवरून राखीव',
  awayLabel: 'दूर',
  driverPayoutShort: 'ड्रायव्हर देयक',
  earlyVerification: 'आगमनपूर्व कागदपत्रे',
  earlyVerificationSub: 'कॅशलेस प्रवेशासाठी आगमनापूर्वी पडताळणी करा',
  approveIdentity: 'मंजूर',
  flagQuery: 'आक्षेप',
  preAuthorizeCashless: 'पूर्व-मंजुरी',
  viewDetails: 'तपशील',
  preApproveCashless: 'पूर्व-मंजूर',
  viewPolicyPdf: 'पॉलिसी',
  acknowledge: 'स्वीकारा',
  acknowledged: 'स्वीकारले',
  bedReadinessTitle: 'बेड सज्जता',
  bedReadinessCheck: 'व्हेंटिलेटर आणि मॉनिटर सज्ज · सत्यापित कागदपत्रे:',
  queueClearTitle: 'रांग रिकामी आहे',
  queueClearSub: 'येणाऱ्या रुग्णाची कागदपत्रे येथे आपोआप दिसतील.',
  admissionPreApproved: 'प्रवेश पूर्व-मंजूर',
  preApproveAdmission: 'प्रवेश पूर्व-मंजूर करा',
  contactIncomingEmt: 'EMT ला कॉल करा',

  adminCommandTitle: 'जनरक्षक कमांड',
  adminCommandSub: 'पुणे स्वायत्त EMS',
  liveSyncActive: 'लाइव्ह सिंक',
  reconnecting: 'पुन्हा जोडत आहे',
  fleetReady: 'उपलब्ध ताफा',
  activeIncidents: 'सक्रिय',
  openIcuBeds: 'रिकामे ICU',
  tabMap: 'लाइव्ह मॅप',
  tabFleet: 'ताफा',
  tabBeds: 'रुग्णालय स्थिती',
  tabSimulation: 'सिम्युलेशन',
  tabLogs: 'लॉग्ज',
  aiPriorityQueue: 'प्राधान्य रांग',
  activeCountWord: 'सक्रिय',
  noActiveDispatches: 'सध्या कोणतेही सक्रिय डिस्पॅच नाही.',
  unitsLabel: 'युनिट्स',
  fleetHeading: 'रुग्णवाहिका ताफा',
  fleetSub: 'सरकारी/धर्मदाय: रुग्णासाठी ₹0 · खाजगी: पहिले 10 किमी ₹300 + ₹12/₹18 प्रति किमी',
  totalUnits: 'युनिट्स',
  colUnitId: 'युनिट आयडी',
  colPlate: 'नंबर प्लेट',
  colDriver: 'ड्रायव्हर',
  colOwnership: 'प्रकार',
  colVehicleType: 'वाहन प्रकार',
  colCareTier: 'केअर स्तर',
  colZone: 'झोन',
  colState: 'स्थिती',
  colUidaiRef: 'UIDAI संदर्भ',
  bedsBanner: 'फक्त पाहण्यासाठी. उपलब्ध बेड संख्या रुग्णालय पॅनेलमधून अपडेट केली जाते.',
  softLockedLabel: 'लॉक',
  icuBedsAvailLabel: 'ICU बेड',
  generalErBedsLabel: 'सामान्य बेड',
  capacityLabel: 'एकूण',
  insuranceAcceptLabel: 'विमा पद्धत',
  simSandboxTitle: 'सिम्युलेशन सँडबॉक्स (फक्त प्रशासक)',
  simSandboxSub: 'बंद रस्ता, वाहतूक, गर्दी आणि ड्युटी नकाराची रिअल-टाइम चाचणी घ्या.',
  simRoadClosureTitle: 'बंद रस्ता जोडा',
  simRoadClosureSub: 'सक्रिय रुग्णवाहिकांसाठी पर्यायी मार्ग तयार करा.',
  simSurgeTitle: 'गर्दी: +4 रुग्ण',
  simSurgeSub: 'स्वारगेट चौकात बहु-रुग्ण घटना ट्रिगर करा.',
  simTrafficTitle: 'वाहतूक स्पाइक',
  simTrafficSub: 'पुणे शहरात 1.85x पीक-अवर ETA चालू/बंद करा.',
  simRefusalTitle: 'ड्युटी नकार चाचणी',
  simRefusalSub: 'ड्युटी नाकारल्यावर पुढील युनिटला आपोआप पाठवा.',
  simResetBtn: 'मूळ स्थितीवर रीसेट करा',
  logsHeading: 'अनुपालन नोंदवही',
  logsSub: 'डिस्पॅच, बेड लॉक, पडताळणी आणि पर्यायी मार्गांची वेळ-नोंद',
  entriesWord: 'नोंदी',
  simExecutedSuffix: 'लागू होऊन लाइव्ह सिंक झाले.',
  onWord: 'चालू',
  offWord: 'बंद',

  paymentHistoryTitle: 'पेमेंट इतिहास',
  paymentHistorySub: 'प्रलंबित आणि भरलेल्या फेऱ्या',
  paymentHistoryBtn: 'पेमेंट',
  filterAll: 'सर्व',
  filterPending: 'प्रलंबित',
  filterPaid: 'भरलेले',
  paidBadge: 'भरलेले',
  pendingBadge: 'प्रलंबित',
  payNowBtn: 'आता भरा',
  noTripsFound: 'या फिल्टरमध्ये कोणत्याही फेऱ्या नाहीत.',
  paymentLockedTitle: 'रुग्णालयात पोहोचल्यावर पेमेंट सुरू होईल',
  paymentLockedSub: 'रुग्णवाहिका रुग्णालयात पोहोचल्यानंतरच भाडे तपशील व पेमेंट पर्याय उपलब्ध होतील.',
  paymentUnlocksOnArrival: 'रुग्णालयात पोहोचल्यावर पेमेंट पर्याय सुरू होतील.',
  tripProgressLabel: 'प्रवास प्रगती',

  availabilityTitle: 'ऑटो-डिस्पॅच उपलब्धता',
  availableForDispatch: 'उपलब्ध',
  notAvailableOffDuty: 'उपलब्ध नाही',
  availabilityAutoNote: 'ऑनलाइन · जवळचा रुग्ण आपोआप तुमच्याकडे येईल.',
  availabilityOffNote: 'ऑफ ड्यूटी · पुढील जवळच्या उपलब्ध रुग्णवाहिकेला रुग्ण जाईल.',
  availabilityBusyNote: 'उपलब्धता बदलण्यापूर्वी चालू फेरी पूर्ण करा.',
  routeOptimizationTitle: 'रुग्णालयासाठी सर्वोत्तम मार्ग',
  routeOptimizationSub: 'रस्त्याची स्थिती पहा आणि योग्य मार्ग निवडा',
  shortestRouteBadge: 'सर्वात लहान',
  clearRouteLabel: 'मोकळा मार्ग',
  activeRouteBadge: 'सक्रिय',
  selectRouteBtn: 'मार्ग निवडा',
  hazardConstruction: 'रस्त्याचे काम',
  hazardHighTraffic: 'जास्त वाहतूक',
  hazardClosedRoad: 'रस्ता बंद',

  manageBedsTitle: 'लाइव्ह बेड आणि विमा नियंत्रण',
  manageBedsSub: 'बदल त्वरित नागरिक व प्रशासक स्क्रीनवर दिसतात',
  payDriverBtn: 'ड्रायव्हरला पैसे द्या',
  driverPaidBadge: 'ड्रायव्हरला अदा केले',
  payoutPendingBadge: 'पेमेंट प्रलंबित',
  hospitalReadOnlyNote: 'फक्त पाहण्यासाठी · रुग्णालय डेस्कद्वारे व्यवस्थापित',

  regionFilterLabel: 'विभाग',
  allRegions: 'सर्व विभाग',
  viewDetailsBtn: 'तपशील व मॉनिटर',
  tripDetailsTitle: 'फेरी देखरेख तपशील',
  regionCasesEmpty: 'या विभागात सध्या कोणतीही केस नाही.',
  paymentStatusCol: 'रुग्ण पेमेंट',
  hospitalPayoutCol: 'रुग्णालय → ड्रायव्हर',
  activeRouteLabel: 'निवडलेला मार्ग',

  cancelBookingLabel: 'बुकिंग रद्द करा',
  remainingWord: 'उर्वरित',
  cancellingBooking: 'रद्द होत आहे...',
  cancellationWindowClosed: 'रुग्णवाहिका रवाना झाली आहे — रद्द करण्याची वेळ संपली',
  autoDispatchedNotice: 'स्मार्ट ऑटो-डिस्पॅच आपोआप जवळची उपलब्ध रुग्णवाहिका नियुक्त करतो.',
};

export const I18N: Record<Language, Translations> = { EN, HI, MR };

export function translateCondition(lang: Language, condition: EmergencyCondition): string {
  const map: Record<EmergencyCondition, Record<Language, string>> = {
    'Road Accident / Trauma': {
      EN: 'Road Accident',
      HI: 'सड़क दुर्घटना',
      MR: 'रस्ता अपघात',
    },
    'Cardiac / Chest Pain': {
      EN: 'Cardiac / Chest Pain',
      HI: 'हृदय / सीने में दर्द',
      MR: 'हृदयविकार / छातीत दुखणे',
    },
    'Pregnancy / Labor': {
      EN: 'Pregnancy / Labor',
      HI: 'प्रसव / गर्भावस्था',
      MR: 'प्रसूती / गर्भधारणा',
    },
    'Breathing Difficulty': {
      EN: 'Breathing Issue',
      HI: 'सांस लेने में तकलीफ़',
      MR: 'श्वास घेण्यास त्रास',
    },
    'Multi-Vehicle Road Crash': {
      EN: 'Multi-Vehicle Crash',
      HI: 'बड़ा वाहन हादसा',
      MR: 'मोठा वाहन अपघात',
    },
  };
  return map[condition]?.[lang] || condition;
}

export function translateOwnership(lang: Language, ownership: OwnershipTier): string {
  const map: Record<OwnershipTier, Record<Language, string>> = {
    Government: { EN: 'Government', HI: 'सरकारी', MR: 'सरकारी' },
    Charitable: { EN: 'Charitable', HI: 'धर्मार्थ', MR: 'धर्मदाय' },
    Private: { EN: 'Private', HI: 'निजी', MR: 'खाजगी' },
  };
  return map[ownership]?.[lang] || ownership;
}

export function translateVehicleType(lang: Language, vehicleType: AmbulanceVehicleType): string {
  const map: Record<AmbulanceVehicleType, Record<Language, string>> = {
    'Small Van': { EN: 'Small Van', HI: 'स्मॉल वैन', MR: 'स्मॉल व्हॅन' },
    'Large Van': { EN: 'Large Van', HI: 'लार्ज वैन', MR: 'लार्ज व्हॅन' },
  };
  return map[vehicleType]?.[lang] || vehicleType;
}

export function translateCareTier(lang: Language, tier: AmbulanceCareTier): string {
  return tier === 'ICU'
    ? lang === 'HI'
      ? 'एडवांस्ड ICU'
      : lang === 'MR'
      ? 'प्रगत ICU'
      : 'Advanced ICU'
    : lang === 'HI'
    ? 'सामान्य (BLS)'
    : lang === 'MR'
    ? 'सामान्य (BLS)'
    : 'Standard (BLS)';
}

export function translateStatus(lang: Language, status: string): string {
  const map: Record<string, Record<Language, string>> = {
    AVAILABLE: { EN: 'AVAILABLE', HI: 'उपलब्ध', MR: 'उपलब्ध' },
    OFF_DUTY: { EN: 'NOT AVAILABLE', HI: 'अनुपलब्ध', MR: 'उपलब्ध नाही' },
    ASSIGNED: { EN: 'DISPATCHED', HI: 'डिस्पैच हुई', MR: 'डिस्पॅच झाली' },
    EN_ROUTE: { EN: 'DISPATCHED', HI: 'डिस्पैच हुई', MR: 'डिस्पॅच झाली' },
    PICKED_UP: { EN: 'PATIENT ON BOARD', HI: 'रोगी सवार', MR: 'रुग्ण बसले' },
    AT_HOSPITAL: { EN: 'REACHED HOSPITAL', HI: 'अस्पताल पहुँचे', MR: 'रुग्णालयात पोहोचले' },
    COMPLETED: { EN: 'COMPLETED', HI: 'पूर्ण', MR: 'पूर्ण' },
  };
  return map[status]?.[lang] || status.replace('_', ' ');
}

export function translatePriorityLabel(lang: Language, label: string): string {
  const map: Record<string, Record<Language, string>> = {
    Critical: { EN: 'Critical', HI: 'गंभीर', MR: 'गंभीर' },
    High: { EN: 'High', HI: 'उच्च', MR: 'उच्च' },
    Urgent: { EN: 'Urgent', HI: 'तत्काल', MR: 'तातडीचे' },
    Moderate: { EN: 'Moderate', HI: 'मध्यम', MR: 'मध्यम' },
    Standard: { EN: 'Standard', HI: 'सामान्य', MR: 'सामान्य' },
  };
  return map[label]?.[lang] || label;
}

export function translateDocStatus(lang: Language, status: DocVerificationStatus): string {
  const map: Record<DocVerificationStatus, Record<Language, string>> = {
    PENDING: { EN: 'Pending Review', HI: 'समीक्षा लंबित', MR: 'पडताळणी प्रलंबित' },
    VERIFIED: { EN: 'Verified', HI: 'सत्यापित', MR: 'सत्यापित' },
    FLAGGED: { EN: 'Flagged', HI: 'आपत्ति दर्ज', MR: 'आक्षेप नोंदवला' },
    PRE_AUTHORIZED: { EN: 'Pre-Authorized', HI: 'पूर्व-स्वीकृत', MR: 'पूर्व-मंजूर' },
    ACKNOWLEDGED: { EN: 'Reviewed', HI: 'देखा गया', MR: 'पाहिले' },
  };
  return map[status]?.[lang] || status;
}

export function translateInsurance(lang: Language, mode: InsuranceMode): string {
  const map: Record<InsuranceMode, Record<Language, string>> = {
    Cashless: { EN: 'Cashless', HI: 'कैशलेस', MR: 'कॅशलेस' },
    TPA: { EN: 'TPA Accepted', HI: 'TPA मान्य', MR: 'TPA मान्य' },
    'Self-Pay': { EN: 'Self-Pay Only', HI: 'केवल स्वयं भुगतान', MR: 'फक्त स्वयं देयक' },
  };
  return map[mode]?.[lang] || mode;
}

export function translateZone(lang: Language, zone: string): string {
  const map: Record<string, Record<Language, string>> = {
    Hadapsar: { EN: 'Hadapsar', HI: 'हडपसर', MR: 'हडपसर' },
    Katraj: { EN: 'Katraj', HI: 'कात्रज', MR: 'कात्रज' },
    Kothrud: { EN: 'Kothrud', HI: 'कोथरूड', MR: 'कोथरूड' },
    'Pune City': { EN: 'Pune City', HI: 'पुणे शहर', MR: 'पुणे शहर' },
    Shivajinagar: { EN: 'Shivajinagar', HI: 'शिवाजीनगर', MR: 'शिवाजीनगर' },
    Baner: { EN: 'Baner', HI: 'बाणेर', MR: 'बाणेर' },
    Wakad: { EN: 'Wakad', HI: 'वाकड', MR: 'वाकड' },
    'Viman Nagar': { EN: 'Viman Nagar', HI: 'विमान नगर', MR: 'विमान नगर' },
  };
  return map[zone]?.[lang] || zone;
}

export function translatePaymentMethod(lang: Language, method: PaymentMethod): string {
  const map: Record<PaymentMethod, Record<Language, string>> = {
    UPI: { EN: 'UPI', HI: 'UPI', MR: 'UPI' },
    CASH: { EN: 'Cash', HI: 'नकद', MR: 'रोख' },
    CARD: { EN: 'Card', HI: 'कार्ड', MR: 'कार्ड' },
    WALLET_INSURANCE: { EN: 'Wallet / Insurance', HI: 'वॉलेट / बीमा', MR: 'वॉलेट / विमा' },
  };
  return map[method]?.[lang] || method;
}
