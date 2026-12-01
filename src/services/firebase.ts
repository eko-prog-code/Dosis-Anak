import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, onValue, get, set } from 'firebase/database';
import { SEED_PRESCRIPTIONS } from '../data/seedPrescriptions';
import type { Prescription, PrescriptionRecord, PrescriptionsMap } from '../types/prescription';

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
 * OR nested under /prescriptions/prescriptions/RESEPxxx (common when importing
 * a root { "prescriptions": { ... } } JSON file into the /prescriptions node).
 */
export function normalizePrescriptions(raw: unknown): PrescriptionRecord[] {
  if (!raw || typeof raw !== 'object') {
    return [];
  }

  const mergedById = new Map<string, PrescriptionRecord>();

  const collect = (node: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(node)) {
      if (isValidPrescription(value)) {
        mergedById.set(key, {
          ...value,
          id: key,
          formula: value.formula || 'Formula 1',
        });
      }
    }
  };

  const rootObj = raw as Record<string, unknown>;
  // Collect direct entries first
  collect(rootObj);

  // If a nested "prescriptions" wrapper exists (e.g. from JSON import), collect & merge it so newer entries like RESEP004 appear
  if (rootObj.prescriptions && typeof rootObj.prescriptions === 'object') {
    collect(rootObj.prescriptions as Record<string, unknown>);
  }

  return Array.from(mergedById.values()).sort((a, b) => {
    const formulaCompare = a.formula.localeCompare(b.formula, 'id', { numeric: true });
    if (formulaCompare !== 0) return formulaCompare;
    return a.id.localeCompare(b.id, 'id', { numeric: true });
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
