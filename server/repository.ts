import fs from 'fs';
import path from 'path';
import { AppStateSnapshot } from '../src/shared/types.ts';
import { SEED_AMBULANCES, SEED_HOSPITALS, createInitialSnapshot } from './seedData.ts';
import { calculateFare, detectPuneRegion } from './aiEngine.ts';

export interface DataRepository {
  load(): AppStateSnapshot;
  save(state: AppStateSnapshot): void;
  reset(): AppStateSnapshot;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'janrakshak_db.json');

/**
 * Modular JSON file-backed repository.
 * Implement DataRepository interface to swap seamlessly to Firebase Firestore or PostgreSQL.
 */
export class JsonFileRepository implements DataRepository {
  private ensureDir(): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  load(): AppStateSnapshot {
    this.ensureDir();
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw) as AppStateSnapshot;
        if (parsed && Array.isArray(parsed.ambulances) && Array.isArray(parsed.hospitals)) {
          parsed.ambulances = parsed.ambulances.map((a) => ({
            ...a,
            vehicleType: a.vehicleType || (a.careTier === 'ICU' ? 'Large Van' : 'Small Van'),
          }));
          // Ensure newly seeded regional ambulances and hospitals are present
          for (const sa of SEED_AMBULANCES) {
            if (!parsed.ambulances.some((a) => a.id === sa.id)) {
              parsed.ambulances.push(structuredClone(sa));
            }
          }
          for (const sh of SEED_HOSPITALS) {
            if (!parsed.hospitals.some((h) => h.id === sh.id)) {
              parsed.hospitals.push(structuredClone(sh));
            }
          }
          if (Array.isArray(parsed.dispatches)) {
            parsed.dispatches = parsed.dispatches.map((d) => {
              const amb = parsed.ambulances.find((a) => a.id === d.primaryAmbulanceId);
              const vType =
                d.fare?.vehicleType ||
                d.requestedVehicleType ||
                amb?.vehicleType ||
                (d.requestedTier === 'ICU' ? 'Large Van' : 'Small Van');
              const expectedRate = vType === 'Large Van' ? 18 : 12;
              const refreshedFare =
                d.fare?.perKmRate === expectedRate &&
                typeof d.fare?.hospitalBasePayout === 'number' &&
                typeof d.fare?.totalDriverPayout === 'number'
                  ? d.fare
                  : calculateFare(
                      d.fare?.ownership || amb?.ownership || 'Government',
                      d.fare?.careTier || amb?.careTier || d.requestedTier || 'Standard',
                      vType,
                      d.fare?.distanceKm || d.leg1DistanceKm + d.leg2DistanceKm + 4.8,
                      d.fare?.durationMins || d.leg1EtaMinutes + d.leg2EtaMinutes + 8
                    );
              const zone =
                d.zone ||
                detectPuneRegion(d.pickupLocation || { lat: 18.5204, lng: 73.8567 }, d.pickupAddress || '');
              const paymentStatus =
                d.paymentStatus || (d.paidAt || refreshedFare.isFree ? 'PAID' : 'PENDING');
              const hospitalPayoutStatus = d.hospitalPayoutStatus || 'PENDING';
              return {
                ...d,
                zone,
                requestedVehicleType: d.requestedVehicleType || vType,
                fare: refreshedFare,
                paymentStatus,
                hospitalPayoutStatus,
              };
            });
          }
          return parsed;
        }
      } catch {
        // Recover with clean seed data if file was corrupted
      }
    }
    const seed = createInitialSnapshot();
    this.save(seed);
    return seed;
  }

  save(state: AppStateSnapshot): void {
    this.ensureDir();
    const tmpFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf-8');
    fs.renameSync(tmpFile, DB_FILE);
  }

  reset(): AppStateSnapshot {
    const seed = createInitialSnapshot();
    this.save(seed);
    return seed;
  }
}
