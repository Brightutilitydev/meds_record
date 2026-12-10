import { NextResponse } from "next/server";
import { getSession, SESSION_COOKIE_NAME } from "@/lib/auth";
import { getRequestIp, writeAuditLog } from "@/lib/db";

export async function POST(req: Request) {
  const session = await getSession();
  if (session) {
    await writeAuditLog(
      session.userId,
      "USER_LOGGED_OUT_CLEANLY",
      getRequestIp(req)
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
