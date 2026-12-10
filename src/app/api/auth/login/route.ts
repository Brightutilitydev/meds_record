import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getRequestIp, query, writeAuditLog } from "@/lib/db";
import {
  createSessionToken,
  getRoleDashboardPath,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import type { UserRole } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const role = typeof body.role === "string" ? body.role.trim() : "";

    if (!email || !password || !role) {
      return NextResponse.json(
        { error: "Invalid login credentials or inactive account." },
        { status: 400 }
      );
    }

    const { rows } = await query<{
      id: number;
      email: string;
      password_hash: string;
      role: UserRole;
      is_active: number;
    }>(
      "SELECT id, email, password_hash, role, is_active FROM users WHERE LOWER(email) = LOWER($1) AND role = $2 LIMIT 1",
      [email, role]
    );

    const user = rows[0];
    if (!user || Number(user.is_active) !== 1) {
      return NextResponse.json(
        { error: "Invalid login credentials or inactive account." },
        { status: 401 }
      );
    }

    // Normalize PHP $2y$ prefix for bcryptjs compatibility if needed
    const normalizedHash = user.password_hash.startsWith("$2y$")
      ? "$2a$" + user.password_hash.slice(4)
      : user.password_hash;

    const valid = await bcrypt.compare(password, normalizedHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid login credentials or inactive account." },
        { status: 401 }
      );
    }

    await writeAuditLog(user.id, "LOGIN_SUCCESS", getRequestIp(req));

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const response = NextResponse.json({
      ok: true,
      redirectTo: getRoleDashboardPath(user.role),
    });

    const forwardedProto = req.headers.get("x-forwarded-proto");
    const isHttps =
      forwardedProto === "https" ||
      new URL(req.url).protocol === "https:";

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Database Authentication Error." },
      { status: 500 }
    );
  }
}
