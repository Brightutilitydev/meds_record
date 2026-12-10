import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import type { PatientRecord } from "@/lib/types";
import ReceptionistDashboard from "@/components/ReceptionistDashboard";

export const dynamic = "force-dynamic";

export default async function ReceptionistPage({
  searchParams,
}: {
  searchParams: Promise<{ profile_updated?: string }>;
}) {
  const user = await requireUser(["receptionist", "admin"]);
  const sp = await searchParams;

  const [todayRes, awaitingRes, returningRes, recentRes] = await Promise.all([
    query<{ cnt: string }>(
      "SELECT COUNT(*) AS cnt FROM patients WHERE created_at::date = CURRENT_DATE"
    ),
    query<{ cnt: string }>(
      "SELECT COUNT(*) AS cnt FROM patients WHERE status = 'Awaiting Vitals'"
    ),
    query<PatientRecord>(
      "SELECT id, mrn, first_name, last_name, gender, dob, phone, status, created_at::text FROM patients WHERE status != 'Awaiting Vitals' ORDER BY id DESC"
    ),
    query<PatientRecord>(
      "SELECT id, mrn, first_name, last_name, gender, dob, phone, status, created_at::text FROM patients ORDER BY id DESC LIMIT 5"
    ),
  ]);

  return (
    <ReceptionistDashboard
      user={user}
      totalToday={Number.parseInt(todayRes.rows[0]?.cnt ?? "0", 10)}
      awaitingVitals={Number.parseInt(awaitingRes.rows[0]?.cnt ?? "0", 10)}
      returningPatients={returningRes.rows}
      recentPatients={recentRes.rows}
      profileUpdated={sp.profile_updated === "1"}
    />
  );
}
