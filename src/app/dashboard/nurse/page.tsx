import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import type { PatientRecord, VitalRecord } from "@/lib/types";
import NurseDashboard from "@/components/NurseDashboard";

export const dynamic = "force-dynamic";

export default async function NursePage({
  searchParams,
}: {
  searchParams: Promise<{ profile_updated?: string }>;
}) {
  const user = await requireUser(["nurse", "doctor", "admin"]);
  const sp = await searchParams;

  const [triageRes, registryRes, vitalsRes] = await Promise.all([
    query<PatientRecord>(
      "SELECT id, mrn, first_name, last_name, gender, dob, phone, status, created_at::text FROM patients WHERE status = 'Awaiting Vitals' ORDER BY id ASC"
    ),
    query<PatientRecord>(
      "SELECT id, mrn, first_name, last_name, gender, dob, phone, status, created_at::text FROM patients ORDER BY id DESC LIMIT 100"
    ),
    query<VitalRecord>(
      "SELECT patient_id, blood_pressure, temperature, pulse_rate, weight, to_char(recorded_at, 'YYYY-MM-DD HH24:MI:SS') AS recorded_at FROM vitals ORDER BY recorded_at DESC"
    ),
  ]);

  const vitalsHistoryMap: Record<number, VitalRecord[]> = {};
  for (const v of vitalsRes.rows) {
    if (!vitalsHistoryMap[v.patient_id]) {
      vitalsHistoryMap[v.patient_id] = [];
    }
    vitalsHistoryMap[v.patient_id].push(v);
  }

  return (
    <NurseDashboard
      user={user}
      triagePatients={triageRes.rows}
      allRegistryPatients={registryRes.rows}
      vitalsHistoryMap={vitalsHistoryMap}
      profileUpdated={sp.profile_updated === "1"}
    />
  );
}
