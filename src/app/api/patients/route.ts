import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getAuthenticatedHeaderUser } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(req: Request) {
  const user = await getAuthenticatedHeaderUser(["receptionist", "admin"]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const firstName =
      typeof body.firstName === "string" ? body.firstName.trim() : "";
    const lastName =
      typeof body.lastName === "string" ? body.lastName.trim() : "";
    const gender = typeof body.gender === "string" ? body.gender.trim() : "Male";
    const dob = typeof body.dob === "string" ? body.dob.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";

    if (!firstName || !lastName || !dob) {
      return NextResponse.json(
        { error: "First name, last name, and date of birth are required." },
        { status: 400 }
      );
    }

    const mrn = "PAT-" + randomBytes(3).toString("hex").toUpperCase();

    const { rows } = await query<{ id: number; mrn: string }>(
      "INSERT INTO patients (mrn, first_name, last_name, gender, dob, phone, status) VALUES ($1, $2, $3, $4, $5, $6, 'Awaiting Vitals') RETURNING id, mrn",
      [mrn, firstName, lastName, gender, dob, phone]
    );

    return NextResponse.json({ ok: true, patient: rows[0] });
  } catch (err) {
    console.error("Register patient error:", err);
    return NextResponse.json(
      { error: "Database Error while registering patient." },
      { status: 500 }
    );
  }
}
