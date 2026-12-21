import { OfflineAmbulanceContact } from './types';

export const OFFLINE_DIRECTORY_KEY = 'janrakshak_offline_directory_v1';

export const PUNE_OFFLINE_ZONES: Array<'Hadapsar' | 'Katraj' | 'Kothrud' | 'Pune City'> = [
  'Hadapsar',
  'Katraj',
  'Kothrud',
  'Pune City',
];

export const SEED_OFFLINE_DIRECTORY: OfflineAmbulanceContact[] = [
  // Hadapsar (5)
  {
    id: 'off-had-1',
    zone: 'Hadapsar',
    name: 'Govt 108 EMS Unit — Hadapsar Base',
    phone: '108',
    tier: 'Govt 108',
    ownership: 'Government',
    available24x7: true,
    responseNote: 'Free public EMS • Magarpatta & Gadital',
  },
  {
    id: 'off-had-2',
    zone: 'Hadapsar',
    name: 'Noble Hospital 24x7 Trauma Ambulance',
    phone: '+912066285000',
    tier: 'ICU / ALS',
    ownership: 'Private',
    available24x7: true,
    responseNote: 'Cardiac & ventilator unit • Hadapsar Rd',
  },
  {
    id: 'off-had-3',
    zone: 'Hadapsar',
    name: 'Sahyadri Hadapsar Cardiac ALS',
    phone: '+912067213000',
    tier: 'ICU / ALS',
    ownership: 'Private',
    available24x7: true,
    responseNote: 'Defibrillator & oxygen support',
  },
  {
    id: 'off-had-4',
    zone: 'Hadapsar',
    name: 'Seva Charitable Trust Ambulance',
    phone: '+919822041108',
    tier: 'BLS',
    ownership: 'Charitable',
    available24x7: true,
    responseNote: 'Free non-profit BLS • Solapur Hwy',
  },
  {
    id: 'off-had-5',
    zone: 'Hadapsar',
    name: 'Magarpatta City Emergency Van',
    phone: '+912026890108',
    tier: 'Trauma',
    ownership: 'Private',
    available24x7: true,
    responseNote: '24/7 stretcher & trauma kit',
  },
  // Katraj (5)
  {
    id: 'off-kat-1',
    zone: 'Katraj',
    name: 'Govt 108 EMS Unit — Katraj Chowk',
    phone: '108',
    tier: 'Govt 108',
    ownership: 'Government',
    available24x7: true,
    responseNote: 'Free public EMS • NH-48 bypass',
  },
  {
    id: 'off-kat-2',
    zone: 'Katraj',
    name: 'Bharati Hospital Emergency ALS',
    phone: '+912024371116',
    tier: 'ICU / ALS',
    ownership: 'Charitable',
    available24x7: true,
    responseNote: 'Charitable trust • Dhankawadi',
  },
  {
    id: 'off-kat-3',
    zone: 'Katraj',
    name: 'Kondhwa–Katraj Highway Trauma Unit',
    phone: '+919850123108',
    tier: 'Trauma',
    ownership: 'Private',
    available24x7: true,
    responseNote: 'Rapid highway accident dispatch',
  },
  {
    id: 'off-kat-4',
    zone: 'Katraj',
    name: 'Shivneri Seva Charitable Ambulance',
    phone: '+919766102108',
    tier: 'BLS',
    ownership: 'Charitable',
    available24x7: true,
    responseNote: 'Free patient transfer • Ambegaon',
  },
  {
    id: 'off-kat-5',
    zone: 'Katraj',
    name: 'Sankalp Lifeline Cardiac Van',
    phone: '+919823409108',
    tier: 'ICU / ALS',
    ownership: 'Private',
    available24x7: true,
    responseNote: 'Oxygen, ECG & paramedic crew',
  },
  // Kothrud (5)
  {
    id: 'off-kot-1',
    zone: 'Kothrud',
    name: 'Govt 108 EMS Unit — Kothrud Depot',
    phone: '108',
    tier: 'Govt 108',
    ownership: 'Government',
    available24x7: true,
    responseNote: 'Free public EMS • Paud Road',
  },
  {
    id: 'off-kot-2',
    zone: 'Kothrud',
    name: 'Sahyadri Kothrud ICU Ambulance',
    phone: '+912067213300',
    tier: 'ICU / ALS',
    ownership: 'Private',
    available24x7: true,
    responseNote: 'Mobile ICU • Karve Statue',
  },
  {
    id: 'off-kot-3',
    zone: 'Kothrud',
    name: 'Deenanath Mangeshkar EMS Unit',
    phone: '+912040151000',
    tier: 'ICU / ALS',
    ownership: 'Charitable',
    available24x7: true,
    responseNote: 'Erandwane & Kothrud coverage',
  },
  {
    id: 'off-kot-4',
    zone: 'Kothrud',
    name: 'Sutar Hospital Trauma Response',
    phone: '+912025386444',
    tier: 'Trauma',
    ownership: 'Private',
    available24x7: true,
    responseNote: 'Orthopedic & trauma care',
  },
  {
    id: 'off-kot-5',
    zone: 'Kothrud',
    name: 'Kothrud Nagrik Seva BLS',
    phone: '+919822908102',
    tier: 'BLS',
    ownership: 'Charitable',
    available24x7: true,
    responseNote: 'Free charitable transport • Bavdhan',
  },
  // Pune City (5)
  {
    id: 'off-pun-1',
    zone: 'Pune City',
    name: 'Sassoon General Hospital 108 Base',
    phone: '108',
    tier: 'Govt 108',
    ownership: 'Government',
    available24x7: true,
    responseNote: 'Free Govt EMS • Pune Station',
  },
  {
    id: 'off-pun-2',
    zone: 'Pune City',
    name: 'Ruby Hall Clinic Cardiac Ambulance',
    phone: '+912066455100',
    tier: 'ICU / ALS',
    ownership: 'Private',
    available24x7: true,
    responseNote: 'Ventilator & cardiac care • Sassoon Rd',
  },
  {
    id: 'off-pun-3',
    zone: 'Pune City',
    name: 'KEM Hospital Charitable EMS',
    phone: '+912066037300',
    tier: 'Trauma',
    ownership: 'Charitable',
    available24x7: true,
    responseNote: 'Rasta Peth • 24x7 trauma desk',
  },
  {
    id: 'off-pun-4',
    zone: 'Pune City',
    name: 'Jehangir Hospital Emergency ALS',
    phone: '+912066819999',
    tier: 'ICU / ALS',
    ownership: 'Private',
    available24x7: true,
    responseNote: 'Station Road • Critical transport',
  },
  {
    id: 'off-pun-5',
    zone: 'Pune City',
    name: 'PMC Maternity & 102 Janani EMS',
    phone: '102',
    tier: 'BLS',
    ownership: 'Government',
    available24x7: true,
    responseNote: 'Free maternal & neonatal ambulance',
  },
];

export function loadOfflineDirectory(): OfflineAmbulanceContact[] {
  try {
    const raw = localStorage.getItem(OFFLINE_DIRECTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as OfflineAmbulanceContact[];
      if (Array.isArray(parsed) && parsed.length >= 20) return parsed;
    }
    localStorage.setItem(OFFLINE_DIRECTORY_KEY, JSON.stringify(SEED_OFFLINE_DIRECTORY));
  } catch {
    // Fallback cleanly if storage is restricted
  }
  return SEED_OFFLINE_DIRECTORY;
}
