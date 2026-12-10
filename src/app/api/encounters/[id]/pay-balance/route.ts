import { NextResponse } from "next/server";
import { getAuthenticatedHeaderUser } from "@/lib/auth";
import { withTransaction } from "@/lib/db";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedHeaderUser(["doctor", "admin"]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;
  const encounterId = Number.parseInt(id, 10);
  if (!Number.isFinite(encounterId) || encounterId <= 0) {
    return NextResponse.json({ error: "Invalid encounter ID." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const additionalPayment = Number.parseFloat(
      String(body.additionalPayment ?? "0")
    );
    const balanceMethod =
      typeof body.balanceMethod === "string"
        ? body.balanceMethod.trim()
        : "Cash";
    const balanceDesc =
      typeof body.balanceDesc === "string" ? body.balanceDesc.trim() : "";

    if (!Number.isFinite(additionalPayment) || additionalPayment <= 0) {
      return NextResponse.json(
        { error: "Additional payment must be greater than zero." },
        { status: 400 }
      );
    }

    const updated = await withTransaction(async (client) => {
      const { rows } = await client.query<{
        total_amount: string;
        amount_paid: string;
        payment_description: string | null;
      }>(
        "SELECT total_amount, amount_paid, payment_description FROM encounters WHERE id = $1",
        [encounterId]
      );

      const bill = rows[0];
      if (!bill) return false;

      const totalAmount = Number.parseFloat(bill.total_amount);
      const newPaid = Number.parseFloat(bill.amount_paid) + additionalPayment;
      const newStatus = newPaid >= totalAmount ? "Paid" : "Partial";
      const prevDesc = bill.payment_description || "";
      const updatedDesc =
        `${prevDesc} | Balance paid: $${additionalPayment.toFixed(2)} (${balanceMethod}) - ${balanceDesc}`.trim();

      await client.query(
        "UPDATE encounters SET amount_paid = $1, payment_method = $2, payment_description = $3, payment_status = $4 WHERE id = $5",
        [newPaid, balanceMethod, updatedDesc, newStatus, encounterId]
      );
      return true;
    });

    if (!updated) {
      return NextResponse.json({ error: "Encounter not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Pay balance error:", err);
    return NextResponse.json(
      { error: "Failed to update balance." },
      { status: 500 }
    );
  }
}
