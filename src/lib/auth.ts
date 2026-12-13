import crypto from "node:crypto";
import { cookies } from "next/headers";
import { readDb } from "./store";
import { AdminAccount, AdminUser, CitizenUser, PublicCitizenUser } from "./types";

const SESSION_SECRET = process.env.LAPORPARKIR_SECRET || "laporparkir-bl-dev-secret-2026";
export const CITIZEN_COOKIE = "lpb_citizen_session";
export const ADMIN_COOKIE = "lpb_admin_session";

interface TokenPayload {
  sub: string;
  role: "citizen" | "admin";
  exp: number;
}

function signPayload(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token: string | undefined): TokenPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as TokenPayload;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function createCitizenSessionToken(userId: string): string {
  return signPayload({
    sub: userId,
    role: "citizen",
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  });
}

export function createAdminSessionToken(email: string): string {
  return signPayload({
    sub: email,
    role: "admin",
    exp: Date.now() + 1000 * 60 * 60 * 12,
  });
}

export function sanitizeCitizenUser(user: CitizenUser): PublicCitizenUser {
  const { password_hash: _passwordHash, ...safeUser } = user;
  void _passwordHash;
  return safeUser;
}

export function sanitizeAdminAccount(admin: AdminAccount): AdminUser & {
  active: boolean;
  created_at: string;
} {
  return {
    id: admin.id,
    nama: admin.nama,
    email: admin.email,
    role_label: admin.role_label,
    active: admin.active,
    created_at: admin.created_at,
  };
}

export { hashPassword, verifyPassword } from "./password";

export async function getCurrentCitizen(): Promise<PublicCitizenUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CITIZEN_COOKIE)?.value;
  const payload = verifyToken(token);
  if (!payload || payload.role !== "citizen") return null;
  const db = readDb();
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user || user.status_verifikasi === "suspended") return null;
  return sanitizeCitizenUser(user);
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  const payload = verifyToken(token);
  if (!payload || payload.role !== "admin") return null;
  const db = readDb();
  const admin = (db.admins || []).find(
    (a) => a.email.trim().toLowerCase() === payload.sub.trim().toLowerCase()
  );
  if (!admin || !admin.active) return null;
  return {
    id: admin.id,
    nama: admin.nama,
    email: admin.email,
    role_label: admin.role_label,
  };
}

export { formatPhoneDisplay, normalizePhone } from "./phone-utils";
