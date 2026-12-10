import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import type {
  EncounterHistoryItem,
  PatientRecord,
  VitalRecord,
} from "@/lib/types";
import PatientCaseView from "@/components/PatientCaseView";

export const dynamic = "force-dynamic";

export default async function PatientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser(["doctor", "admin"]);
  const { id } = await params;
  const patientId = Number.parseInt(id, 10);

  if (!Number.isFinite(patientId) || patientId <= 0) {
    return (
      <div style={{ padding: "40px", fontFamily: "sans-serif" }}>
        <h3>❌ Error: Patient record not found in the central registry.</h3>
        <Link href="/dashboard/doctor">Return to Dashboard</Link>
      </div>
    );
  }

  const pRes = await query<PatientRecord>(
    "SELECT id, mrn, first_name, last_name, gender, dob, phone, status, created_at::text FROM patients WHERE id = $1 LIMIT 1",
    [patientId]
  );
  const patient = pRes.rows[0];

  if (!patient) {
    return (
      <div style={{ padding: "40px", fontFamily: "sans-serif" }}>
        <h3>❌ Error: Patient record not found in the central registry.</h3>
        <Link href="/dashboard/doctor">Return to Dashboard</Link>
      </div>
    );
  }

  const [vRes, hRes] = await Promise.all([
    query<VitalRecord>(
      "SELECT patient_id, blood_pressure, temperature, pulse_rate, weight, to_char(recorded_at, 'YYYY-MM-DD HH24:MI:SS') AS recorded_at FROM vitals WHERE patient_id = $1 ORDER BY recorded_at DESC LIMIT 1",
      [patientId]
    ),
    query<{
      encounter_id: number;
      doctor_id: number;
      symptoms: string;
      clinical_note: string | null;
      diagnosis_code: string;
      created_at: string;
      total_amount: string;
      amount_paid: string;
      payment_method: string | null;
      payment_description: string | null;
      payment_status: string;
      rx_id: number | null;
      medication_name: string | null;
      dosage: string | null;
      frequency: string | null;
      duration: string | null;
      rx_status: string | null;
    }>(
      `SELECT e.id AS encounter_id, e.doctor_id, e.symptoms, e.clinical_note, e.diagnosis_code,
              to_char(e.created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at,
              e.total_amount, e.amount_paid, e.payment_method, e.payment_description, e.payment_status,
              p.id AS rx_id, p.medication_name, p.dosage, p.frequency, p.duration, p.status AS rx_status
       FROM encounters e
       LEFT JOIN prescriptions p ON e.id = p.encounter_id
       WHERE e.patient_id = $1
       ORDER BY e.created_at DESC, e.id DESC, p.id DESC`,
      [patientId]
    ),
  ]);

  const historyMap = new Map<number, EncounterHistoryItem>();
  for (const row of hRes.rows) {
    let entry = historyMap.get(row.encounter_id);
    if (!entry) {
      entry = {
        encounter_id: row.encounter_id,
        doctor_id: row.doctor_id,
        created_at: row.created_at,
        diagnosis_code: row.diagnosis_code,
        symptoms: row.symptoms,
        clinical_note: row.clinical_note ?? "",
        total_amount: Number.parseFloat(row.total_amount) || 0,
        amount_paid: Number.parseFloat(row.amount_paid) || 0,
        payment_method: row.payment_method ?? "N/A",
        payment_description: row.payment_description ?? "",
        payment_status: row.payment_status ?? "Unpaid",
        meds: [],
      };
      historyMap.set(row.encounter_id, entry);
    }

    if (row.rx_id) {
      entry.meds.push({
        rx_id: row.rx_id,
        medication_name: row.medication_name ?? "",
        dosage: row.dosage ?? "",
        frequency: row.frequency ?? "",
        duration: row.duration ?? "",
        rx_status: row.rx_status ?? "active",
      });
    }
  }

  return (
    <PatientCaseView
      user={user}
      patient={patient}
      latestVitals={vRes.rows[0] ?? null}
      history={Array.from(historyMap.values())}
    />
  );
}
