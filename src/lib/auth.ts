import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { query } from "./db";
import type { HeaderUser, SessionPayload, UserRole } from "./types";

export const SESSION_COOKIE_NAME = "ozoheve_session";

const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150";

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "dev-only-insecure-secret-change-in-prod";
  return new TextEncoder().encode(secret);
}

export function getRoleDashboardPath(role: string): string {
  switch (role) {
    case "receptionist":
      return "/dashboard/receptionist";
    case "nurse":
      return "/dashboard/nurse";
    case "doctor":
    case "admin":
      return "/dashboard/doctor";
    case "pharmacist":
      return "/dashboard/pharmacist";
    default:
      return "/";
  }
}

export function normalizeAvatarPath(raw?: string | null): string {
  if (!raw || !raw.trim()) return DEFAULT_AVATAR;
  const trimmed = raw.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export async function createSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId !== "number" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role as UserRole,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getAuthenticatedHeaderUser(
  allowedRoles?: UserRole[]
): Promise<HeaderUser | null> {
  const session = await getSession();
  if (!session) return null;

  const { rows } = await query<{
    id: number;
    email: string;
    full_name: string | null;
    profile_pic: string | null;
    role: UserRole;
    is_active: number;
  }>(
    "SELECT id, email, full_name, profile_pic, role, is_active FROM users WHERE id = $1 LIMIT 1",
    [session.userId]
  );

  const user = rows[0];
  if (!user || Number(user.is_active) !== 1) {
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    fullName: user.full_name?.trim() || user.email,
    profilePic: normalizeAvatarPath(user.profile_pic),
    role: user.role,
  };
}

export async function requireUser(allowedRoles?: UserRole[]): Promise<HeaderUser> {
  const user = await getAuthenticatedHeaderUser(allowedRoles);
  if (!user) {
    redirect("/");
  }
  return user;
}
