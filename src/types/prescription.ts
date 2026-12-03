export interface Medication {
  name: string;
  form: string;
  strength?: number;
  strength_unit?: string;
  dose_per_package: number;
  dose_unit: string;
  display_dose?: string;
  total_dose?: number;
  total_dose_unit?: string;
  total_required?: number;
  total_required_unit?: string;
  display_total_required?: string;
  verification_required?: boolean;
}

export interface PatientInfo {
  weight: number;
  weight_unit: string;
}

export interface Prescription {
  category: string;
  patient: PatientInfo;
  frequency_per_day: number;
  interval_hours?: number;
  administration_timing?: string;
  administration_instruction?: string;
  dose_per_intake: number;
  dose_unit: string;
  duration_days: number;
  total_packages: number;
  formula: string;
  medications: Record<string, Medication>;
}

export interface PrescriptionRecord extends Prescription {
  id: string;
  /** Internal RTDB relative path (e.g. 'prescriptions/prescriptions/RESEP001') */
  storagePath?: string;
}

export type PrescriptionsMap = Record<string, Prescription>;
