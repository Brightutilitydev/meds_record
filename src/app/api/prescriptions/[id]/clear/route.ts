import { NextResponse } from "next/server";
import { getAuthenticatedHeaderUser } from "@/lib/auth";
import { withTransaction } from "@/lib/db";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedHeaderUser(["doctor", "admin"]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;
  const rxId = Number.parseInt(id, 10);
  if (!Number.isFinite(rxId) || rxId <= 0) {
    return NextResponse.json(
      { error: "Invalid prescription ID." },
      { status: 400 }
    );
  }

  try {
    await withTransaction(async (client) => {
      const findRes = await client.query<{ encounter_id: number }>(
        "SELECT encounter_id FROM prescriptions WHERE id = $1",
        [rxId]
      );
      const record = findRes.rows[0];
      if (record) {
        await client.query(
          "DELETE FROM prescriptions WHERE id = $1 AND status = 'completed'",
          [rxId]
        );
        await client.query("DELETE FROM encounters WHERE id = $1", [
          record.encounter_id,
        ]);
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Clear Rx error:", err);
    return NextResponse.json(
      { error: "Failed to clear log card." },
      { status: 500 }
    );
  }
}
