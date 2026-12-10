import { NextResponse } from "next/server";
import { getAuthenticatedHeaderUser } from "@/lib/auth";
import { getRequestIp, withTransaction, writeAuditLog } from "@/lib/db";

export async function POST(req: Request) {
  const user = await getAuthenticatedHeaderUser(["doctor", "admin"]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const patientId = Number.parseInt(String(body.patientId ?? ""), 10);
    const symptoms =
      typeof body.symptoms === "string" ? body.symptoms.trim() : "";
    const clinicalNote =
      typeof body.clinicalNote === "string" ? body.clinicalNote.trim() : "";
    const diagnosisCode =
      typeof body.diagnosisCode === "string" ? body.diagnosisCode.trim() : "";

    const totalAmount = Number.parseFloat(String(body.totalAmount ?? "0")) || 0;
    const amountPaid = Number.parseFloat(String(body.amountPaid ?? "0")) || 0;
    const paymentMethod =
      typeof body.paymentMethod === "string"
        ? body.paymentMethod.trim()
        : "Cash";
    const paymentDescription =
      typeof body.paymentDescription === "string"
        ? body.paymentDescription.trim()
        : "";

    const medicationName =
      typeof body.medicationName === "string" ? body.medicationName.trim() : "";
    const dosage = typeof body.dosage === "string" ? body.dosage.trim() : "";
    const frequency =
      typeof body.frequency === "string" ? body.frequency.trim() : "";
    const duration =
      typeof body.duration === "string" ? body.duration.trim() : "";

    if (!Number.isFinite(patientId) || patientId <= 0) {
      return NextResponse.json({ error: "Invalid patient ID." }, { status: 400 });
    }

    if (!symptoms || !diagnosisCode) {
      return NextResponse.json(
        { error: "Symptoms and Diagnosis fields are mandatory before saving." },
        { status: 400 }
      );
    }

    let paymentStatus = "Unpaid";
    if (amountPaid >= totalAmount && totalAmount > 0) {
      paymentStatus = "Paid";
    } else if (amountPaid > 0) {
      paymentStatus = "Partial";
    }

    await withTransaction(async (client) => {
      const encResult = await client.query<{ id: number }>(
        `INSERT INTO encounters
          (patient_id, doctor_id, symptoms, clinical_note, diagnosis_code, total_amount, amount_paid, payment_method, payment_description, payment_status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
         RETURNING id`,
        [
          patientId,
          user.id,
          symptoms,
          clinicalNote,
          diagnosisCode,
          totalAmount,
          amountPaid,
          paymentMethod,
          paymentDescription,
          paymentStatus,
        ]
      );

      const encounterId = encResult.rows[0].id;

      if (medicationName) {
        await client.query(
          `INSERT INTO prescriptions
            (encounter_id, patient_id, medication_name, dosage, frequency, duration, status)
           VALUES ($1, $2, $3, $4, $5, $6, 'active')`,
          [encounterId, patientId, medicationName, dosage, frequency, duration]
        );
      }

      await client.query(
        "UPDATE patients SET status = 'Awaiting Medicine' WHERE id = $1",
        [patientId]
      );

      await writeAuditLog(
        user.id,
        `CREATED_ENCOUNTER_&_PRESCRIPTION_PATIENT_#${patientId}`,
        getRequestIp(req),
        client
      );
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Create encounter error:", err);
    return NextResponse.json(
      { error: "Database integrity error while saving encounter." },
      { status: 500 }
    );
  }
}
