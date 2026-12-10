import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import type { PharmacyQueueItem } from "@/lib/types";
import PharmacistDashboard from "@/components/PharmacistDashboard";

export const dynamic = "force-dynamic";

export default async function PharmacistPage({
  searchParams,
}: {
  searchParams: Promise<{ profile_updated?: string }>;
}) {
  const user = await requireUser(["pharmacist", "admin"]);
  const sp = await searchParams;

  const [activeRes, dispensedRes] = await Promise.all([
    query<PharmacyQueueItem>(
      `SELECT
        p.id AS prescription_id,
        p.medication_name,
        p.dosage,
        p.frequency,
        p.duration,
        p.status,
        pat.id AS patient_id,
        pat.mrn,
        CONCAT(pat.first_name, ' ', pat.last_name) AS patient_name,
        e.id AS encounter_id,
        to_char(e.created_at, 'YYYY-MM-DD HH24:MI:SS') AS encounter_date
      FROM prescriptions p
      LEFT JOIN patients pat ON p.patient_id = pat.id
      LEFT JOIN encounters e ON p.encounter_id = e.id
      WHERE p.status = 'active'
      ORDER BY e.created_at ASC, p.id ASC`
    ),
    query<PharmacyQueueItem>(
      `SELECT
        p.id AS prescription_id,
        p.medication_name,
        p.dosage,
        p.frequency,
        p.duration,
        p.status,
        pat.id AS patient_id,
        pat.mrn,
        CONCAT(pat.first_name, ' ', pat.last_name) AS patient_name,
        e.id AS encounter_id,
        to_char(e.created_at, 'YYYY-MM-DD HH24:MI:SS') AS encounter_date
      FROM prescriptions p
      LEFT JOIN patients pat ON p.patient_id = pat.id
      LEFT JOIN encounters e ON p.encounter_id = e.id
      WHERE p.status = 'completed'
      ORDER BY p.id DESC
      LIMIT 25`
    ),
  ]);

  return (
    <PharmacistDashboard
      user={user}
      activePrescriptions={activeRes.rows}
      dispensedOrders={dispensedRes.rows}
      profileUpdated={sp.profile_updated === "1"}
    />
  );
}
