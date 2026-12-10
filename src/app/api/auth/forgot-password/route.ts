import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getRequestIp, query, writeAuditLog } from "@/lib/db";

const PASSWORD_PATTERN =
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword.trim() : "";
    const confirmPassword =
      typeof body.confirmPassword === "string"
        ? body.confirmPassword.trim()
        : "";

    if (!email || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { error: "All authentication fields are mandatory." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "Security access keys do not match. Please verify." },
        { status: 400 }
      );
    }

    if (!PASSWORD_PATTERN.test(newPassword)) {
      return NextResponse.json(
        {
          error:
            "Password does not meet system security policy guidelines! It must be at least 8 characters long and include alphanumeric characters along with at least one symbol (e.g., @, $, !, %, *, ?, &).",
        },
        { status: 400 }
      );
    }

    const { rows } = await query<{ id: number; role: string }>(
      "SELECT id, role FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1",
      [email]
    );

    const user = rows[0];
    if (!user) {
      return NextResponse.json(
        { error: "Email address not found in the authorized staff registry." },
        { status: 404 }
      );
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await query("UPDATE users SET password_hash = $1 WHERE id = $2", [
      hash,
      user.id,
    ]);

    await writeAuditLog(
      user.id,
      "PASSWORD_RESET_PERFORMED_BY_USER",
      getRequestIp(req)
    );

    return NextResponse.json({
      ok: true,
      message: "Password updated successfully! You can now log in.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { error: "System error during credential update." },
      { status: 500 }
    );
  }
}
