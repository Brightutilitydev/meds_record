import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import type { PatientRecord } from "@/lib/types";
import DoctorDashboard from "@/components/DoctorDashboard";

export const dynamic = "force-dynamic";

export default async function DoctorPage({
  searchParams,
}: {
  searchParams: Promise<{
    notify?: string;
    patient_deleted?: string;
    profile_updated?: string;
  }>;
}) {
  const user = await requireUser(["doctor", "admin"]);
  const sp = await searchParams;

  const [totalRes, rxRes, encRes, patientsRes] = await Promise.all([
    query<{ cnt: string }>("SELECT COUNT(*) AS cnt FROM patients"),
    query<{ cnt: string }>(
      "SELECT COUNT(*) AS cnt FROM prescriptions WHERE status = 'active'"
    ),
    query<{ cnt: string }>(
      "SELECT COUNT(*) AS cnt FROM encounters WHERE doctor_id = $1",
      [user.id]
    ),
    query<PatientRecord>(
      "SELECT id, mrn, first_name, last_name, gender, dob, phone, status, created_at::text FROM patients WHERE status IN ('Vitals Taken', 'Discharged') ORDER BY id DESC"
    ),
  ]);

  let initialNotice = "";
  if (sp.notify === "deleted" || sp.patient_deleted === "1") {
    initialNotice = "Patient file permanently purged from system logs.";
  } else if (sp.profile_updated === "1") {
    initialNotice = "Profile updated successfully.";
  }

  return (
    <DoctorDashboard
      user={user}
      totalPatients={Number.parseInt(totalRes.rows[0]?.cnt ?? "0", 10)}
      pendingRx={Number.parseInt(rxRes.rows[0]?.cnt ?? "0", 10)}
      myEncounters={Number.parseInt(encRes.rows[0]?.cnt ?? "0", 10)}
      patients={patientsRes.rows}
      initialNotice={initialNotice}
    />
  );
}
