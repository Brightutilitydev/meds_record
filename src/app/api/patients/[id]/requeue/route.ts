import { NextResponse } from "next/server";
import { getAuthenticatedHeaderUser } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedHeaderUser(["receptionist", "admin"]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;
  const patientId = Number.parseInt(id, 10);
  if (!Number.isFinite(patientId) || patientId <= 0) {
    return NextResponse.json({ error: "Invalid patient ID" }, { status: 400 });
  }

  try {
    const result = await query(
      "UPDATE patients SET status = 'Awaiting Vitals' WHERE id = $1 RETURNING id",
      [patientId]
    );
    if (result.rowCount === 0) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Requeue error:", err);
    return NextResponse.json(
      { error: "Failed to re-queue patient." },
      { status: 500 }
    );
  }
}
