import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, onValue, get, set, remove } from 'firebase/database';
import { SEED_PRESCRIPTIONS } from '../data/seedPrescriptions';
import type { Medication, Prescription, PrescriptionRecord, PrescriptionsMap } from '../types/prescription';

const firebaseConfig = {
  apiKey: 'AIzaSyD5j8rwHLQf_Hkt_jepLhODpNo8bCPxM-Q',
  authDomain: 'enkripsi-app.firebaseapp.com',
  databaseURL: 'https://enkripsi-app-default-rtdb.firebaseio.com',
  projectId: 'enkripsi-app',
  storageBucket: 'enkripsi-app.firebasestorage.app',
  messagingSenderId: '492469125959',
  appId: '1:492469125959:web:3a8129dbbf05a581de8262',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const database = getDatabase(app);

const PRESCRIPTIONS_PATH = 'prescriptions';
const NESTED_PRESCRIPTIONS_PATH = 'prescriptions/prescriptions';

export const DEFAULT_CATEGORIES = [
  'Obat Batuk Pilek',
  'Antibiotik',
  'AntiPiretik',
] as const;

function isValidPrescription(value: unknown): value is Prescription {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<Prescription>;
  return Boolean(candidate.category && candidate.patient && candidate.medications);
}

/**
 * Only seeds initial data if the /prescriptions node is completely empty,
 * preserving manual additions/imports made directly in Firebase Realtime Database.
 */
export async function syncInitialPrescriptions(): Promise<void> {
  const prescriptionsRef = ref(database, PRESCRIPTIONS_PATH);
  const snapshot = await get(prescriptionsRef);
  const current = snapshot.val();

  if (!current || (typeof current === 'object' && Object.keys(current).length === 0)) {
    await set(prescriptionsRef, SEED_PRESCRIPTIONS);
  }
}

/**
 * Extracts prescriptions whether stored directly under /prescriptions/RESEPxxx
 * OR nested under /prescriptions/prescriptions/RESEPxxx.
 */
export function normalizePrescriptions(raw: unknown): PrescriptionRecord[] {
  if (!raw || typeof raw !== 'object') {
    return [];
  }

  const mergedById = new Map<string, PrescriptionRecord>();

  const collect = (node: Record<string, unknown>, basePath: string) => {
    for (const [key, value] of Object.entries(node)) {
      if (isValidPrescription(value)) {
        mergedById.set(key, {
          ...value,
          id: key,
          formula: value.formula || 'Formula 1',
          storagePath: `${basePath}/${key}`,
        });
      }
    }
  };

  const rootObj = raw as Record<string, unknown>;
  collect(rootObj, PRESCRIPTIONS_PATH);

  if (rootObj.prescriptions && typeof rootObj.prescriptions === 'object') {
    collect(rootObj.prescriptions as Record<string, unknown>, NESTED_PRESCRIPTIONS_PATH);
  }

  return Array.from(mergedById.values()).sort((a, b) => {
    const idCompare = a.id.localeCompare(b.id, 'id', { numeric: true });
    if (idCompare !== 0) return idCompare;
    return a.formula.localeCompare(b.formula, 'id', { numeric: true });
  });
}

export function subscribePrescriptions(
  onData: (records: PrescriptionRecord[]) => void,
  onError: (error: Error) => void,
): () => void {
  const prescriptionsRef = ref(database, PRESCRIPTIONS_PATH);
  const unsubscribe = onValue(
    prescriptionsRef,
    (snapshot) => {
      const data = snapshot.val() as PrescriptionsMap | null;
      onData(normalizePrescriptions(data));
    },
    (error) => {
      onError(error instanceof Error ? error : new Error('Gagal membaca Firebase Realtime Database'));
    },
  );

  return unsubscribe;
}

/**
 * Strips undefined values from an object before writing to Firebase RTDB
 * (Firebase RTDB rejects payloads containing `undefined`).
 */
function sanitizeMedication(med: Medication): Medication {
  const clean: Medication = {
    name: med.name.trim(),
    form: med.form.trim() || 'TAB',
    dose_per_package: Number(med.dose_per_package),
    dose_unit: med.dose_unit.trim() || 'mg',
  };

  if (med.strength !== undefined && Number.isFinite(med.strength) && med.strength > 0) {
    clean.strength = Number(med.strength);
  }
  if (med.strength_unit && med.strength_unit.trim()) {
    clean.strength_unit = med.strength_unit.trim();
  }
  if (med.display_dose && med.display_dose.trim()) {
    clean.display_dose = med.display_dose.trim();
  }
  if (med.total_dose !== undefined && Number.isFinite(med.total_dose)) {
    clean.total_dose = Number(med.total_dose);
  }
  if (med.total_dose_unit && med.total_dose_unit.trim()) {
    clean.total_dose_unit = med.total_dose_unit.trim();
  }
  if (med.total_required !== undefined && Number.isFinite(med.total_required)) {
    clean.total_required = Number(med.total_required);
  }
  if (med.total_required_unit && med.total_required_unit.trim()) {
    clean.total_required_unit = med.total_required_unit.trim();
  }
  if (med.display_total_required && med.display_total_required.trim()) {
    clean.display_total_required = med.display_total_required.trim();
  }
  if (med.verification_required !== undefined) {
    clean.verification_required = Boolean(med.verification_required);
  }

  return clean;
}

function sanitizePrescriptionPayload(payload: Prescription): Prescription {
  const cleanMeds: Record<string, Medication> = {};
  Object.entries(payload.medications).forEach(([key, med]) => {
    cleanMeds[key] = sanitizeMedication(med);
  });

  const clean: Prescription = {
    category: payload.category.trim(),
    formula: payload.formula.trim() || 'Formula 1',
    patient: {
      weight: Number(payload.patient.weight),
      weight_unit: payload.patient.weight_unit.trim() || 'kg',
    },
    frequency_per_day: Number(payload.frequency_per_day),
    dose_per_intake: Number(payload.dose_per_intake),
    dose_unit: payload.dose_unit.trim() || 'bungkus',
    duration_days: Number(payload.duration_days),
    total_packages: Number(payload.total_packages),
    medications: cleanMeds,
  };

  if (payload.interval_hours !== undefined && Number.isFinite(payload.interval_hours) && payload.interval_hours > 0) {
    clean.interval_hours = Number(payload.interval_hours);
  }
  if (payload.administration_timing && payload.administration_timing.trim()) {
    clean.administration_timing = payload.administration_timing.trim();
  }
  if (payload.administration_instruction && payload.administration_instruction.trim()) {
    clean.administration_instruction = payload.administration_instruction.trim();
  }

  return clean;
}

/**
 * Resolves the active base collection path in Firebase RTDB so new entries
 * live alongside existing records (e.g. /prescriptions/prescriptions if nested).
 */
async function resolveCollectionBasePath(): Promise<string> {
  const snapshot = await get(ref(database, PRESCRIPTIONS_PATH));
  const raw = snapshot.val() as Record<string, unknown> | null;
  if (raw && typeof raw === 'object' && raw.prescriptions && typeof raw.prescriptions === 'object') {
    return NESTED_PRESCRIPTIONS_PATH;
  }
  return PRESCRIPTIONS_PATH;
}

export async function savePrescription(
  id: string,
  payload: Prescription,
  existingStoragePath?: string,
): Promise<void> {
  const cleanId = id.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!cleanId) {
    throw new Error('ID Resep tidak valid.');
  }

  const sanitized = sanitizePrescriptionPayload(payload);
  const targetPath = existingStoragePath || `${await resolveCollectionBasePath()}/${cleanId}`;
  await set(ref(database, targetPath), sanitized);
}

export async function deletePrescription(record: PrescriptionRecord): Promise<void> {
  if (record.storagePath) {
    await remove(ref(database, record.storagePath));
    return;
  }

  // Fallback: remove from both possible locations if storagePath wasn't present
  await Promise.all([
    remove(ref(database, `${PRESCRIPTIONS_PATH}/${record.id}`)),
    remove(ref(database, `${NESTED_PRESCRIPTIONS_PATH}/${record.id}`)),
  ]);
}

export function getNextPrescriptionId(existing: PrescriptionRecord[]): string {
  let maxNum = 0;
  for (const rec of existing) {
    const match = /^RESEP(\d+)$/i.exec(rec.id);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }
  const next = maxNum + 1;
  return `RESEP${String(next).padStart(3, '0')}`;
}
