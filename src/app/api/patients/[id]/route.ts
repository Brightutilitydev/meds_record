import { NextResponse } from "next/server";
import { getAuthenticatedHeaderUser } from "@/lib/auth";
import { getRequestIp, withTransaction, writeAuditLog } from "@/lib/db";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedHeaderUser(["doctor", "admin"]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;
  const patientId = Number.parseInt(id, 10);
  if (!Number.isFinite(patientId) || patientId <= 0) {
    return NextResponse.json({ error: "Invalid patient ID" }, { status: 400 });
  }

  try {
    const deletedMrn = await withTransaction(async (client) => {
      const found = await client.query<{ mrn: string }>(
        "SELECT mrn FROM patients WHERE id = $1",
        [patientId]
      );
      if (found.rowCount === 0) {
        return null;
      }
      const mrn = found.rows[0].mrn;

      await client.query("DELETE FROM prescriptions WHERE patient_id = $1", [
        patientId,
      ]);
      await client.query("DELETE FROM vitals WHERE patient_id = $1", [
        patientId,
      ]);
      await client.query("DELETE FROM encounters WHERE patient_id = $1", [
        patientId,
      ]);
      await client.query("DELETE FROM patients WHERE id = $1", [patientId]);

      await writeAuditLog(
        user.id,
        `PERMANENTLY_DELETED_PATIENT_#${patientId}_(${mrn})`,
        getRequestIp(req),
        client
      );
      return mrn;
    });

    if (!deletedMrn) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete patient error:", err);
    return NextResponse.json(
      { error: "Failed to delete patient file." },
      { status: 500 }
    );
  }
}
