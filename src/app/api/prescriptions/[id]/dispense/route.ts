import { NextResponse } from "next/server";
import { getAuthenticatedHeaderUser } from "@/lib/auth";
import { getRequestIp, withTransaction, writeAuditLog } from "@/lib/db";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedHeaderUser(["pharmacist", "admin"]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;
  const prescriptionId = Number.parseInt(id, 10);
  if (!Number.isFinite(prescriptionId) || prescriptionId <= 0) {
    return NextResponse.json(
      { error: "Invalid prescription ID." },
      { status: 400 }
    );
  }

  try {
    await withTransaction(async (client) => {
      const rxRes = await client.query<{ patient_id: number }>(
        "SELECT patient_id FROM prescriptions WHERE id = $1",
        [prescriptionId]
      );
      const rxData = rxRes.rows[0];

      await client.query(
        "UPDATE prescriptions SET status = 'completed' WHERE id = $1",
        [prescriptionId]
      );

      if (rxData?.patient_id) {
        const remRes = await client.query<{ cnt: string }>(
          "SELECT COUNT(*) AS cnt FROM prescriptions WHERE patient_id = $1 AND status = 'active'",
          [rxData.patient_id]
        );
        const remainingActive = Number.parseInt(remRes.rows[0]?.cnt ?? "0", 10);
        if (remainingActive === 0) {
          await client.query(
            "UPDATE patients SET status = 'Discharged' WHERE id = $1",
            [rxData.patient_id]
          );
        }
      }

      await writeAuditLog(
        user.id,
        `Dispensed prescription ID: ${prescriptionId} by ${user.fullName}`,
        getRequestIp(req),
        client
      );
    });

    return NextResponse.json({
      ok: true,
      message: `Prescription #${prescriptionId} dispensed successfully and logged securely.`,
    });
  } catch (err) {
    console.error("Dispense error:", err);
    return NextResponse.json(
      { error: "Dispensing failed." },
      { status: 500 }
    );
  }
}
