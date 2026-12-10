export type UserRole =
  | "receptionist"
  | "nurse"
  | "doctor"
  | "pharmacist"
  | "admin";

export interface SessionPayload {
  userId: number;
  email: string;
  role: UserRole;
}

export interface HeaderUser {
  id: number;
  email: string;
  fullName: string;
  profilePic: string;
  role: UserRole;
}

export interface PatientRecord {
  id: number;
  mrn: string;
  first_name: string;
  last_name: string;
  gender: string;
  dob: string;
  phone: string;
  status: string;
  created_at: string;
}

export interface VitalRecord {
  id?: number;
  patient_id: number;
  nurse_id?: number;
  blood_pressure: string;
  temperature: number;
  pulse_rate: number;
  weight: number;
  recorded_at: string;
}

export interface PrescriptionItem {
  rx_id: number;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  rx_status: string;
}

export interface EncounterHistoryItem {
  encounter_id: number;
  doctor_id: number;
  created_at: string;
  diagnosis_code: string;
  symptoms: string;
  clinical_note: string;
  total_amount: number;
  amount_paid: number;
  payment_method: string;
  payment_description: string;
  payment_status: string;
  meds: PrescriptionItem[];
}

export interface PharmacyQueueItem {
  prescription_id: number;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  status: string;
  patient_id: number;
  mrn: string;
  patient_name: string;
  encounter_id: number;
  encounter_date: string;
}
