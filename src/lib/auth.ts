import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { AdminUser } from "./types";

export const ADMIN_COOKIE_NAME = "clinic_admin_session";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    // Never fall back to a known value, in any environment.
    throw new Error("JWT_SECRET is not set. Add it to the environment (.env.local or .env.production).");
  }
  if (secret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters long.");
  }
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(user: AdminUser): Promise<string> {
  return new SignJWT({
    sub: String(user.id),
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getJwtSecret());
}

export async function verifyAdminToken(token: string): Promise<AdminUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub || !payload.email) return null;
    return {
      id: Number(payload.sub),
      email: String(payload.email),
      name: String(payload.name || "Clinic Admin"),
      role: String(payload.role || "admin"),
    };
  } catch {
    return null;
  }
}

export async function getSessionAdmin(): Promise<AdminUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;
    return await verifyAdminToken(token);
  } catch {
    return null;
  }
}

