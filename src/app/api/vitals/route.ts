import { NextResponse } from "next/server";
import { getAuthenticatedHeaderUser } from "@/lib/auth";
import { getRequestIp, withTransaction, writeAuditLog } from "@/lib/db";

export async function POST(req: Request) {
  const user = await getAuthenticatedHeaderUser(["nurse", "doctor", "admin"]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const patientId = Number.parseInt(String(body.patientId ?? ""), 10);
    const bloodPressure =
      typeof body.bloodPressure === "string" ? body.bloodPressure.trim() : "";
    const temperature = Number.parseFloat(String(body.temperature ?? ""));
    const pulseRate = Number.parseInt(String(body.pulseRate ?? ""), 10);
    const weight = Number.parseFloat(String(body.weight ?? ""));

    if (
      !Number.isFinite(patientId) ||
      patientId <= 0 ||
      !bloodPressure ||
      !Number.isFinite(temperature) ||
      temperature <= 0 ||
      !Number.isFinite(pulseRate) ||
      pulseRate <= 0 ||
      !Number.isFinite(weight) ||
      weight <= 0
    ) {
      return NextResponse.json(
        { error: "All vital metrics fields must be populated with correct values." },
        { status: 400 }
      );
    }

    await withTransaction(async (client) => {
      await client.query(
        "INSERT INTO vitals (patient_id, nurse_id, blood_pressure, temperature, pulse_rate, weight, recorded_at) VALUES ($1, $2, $3, $4, $5, $6, NOW())",
        [patientId, user.id, bloodPressure, temperature, pulseRate, weight]
      );

      await client.query(
        "UPDATE patients SET status = 'Vitals Taken' WHERE id = $1",
        [patientId]
      );

      await writeAuditLog(
        user.id,
        `LOGGED_VITALS_FOR_PATIENT_ID_#${patientId}`,
        getRequestIp(req),
        client
      );
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Vitals error:", err);
    return NextResponse.json(
      { error: "Database rejected vitals record." },
      { status: 500 }
    );
  }
}
