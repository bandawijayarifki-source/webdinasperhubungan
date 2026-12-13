import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  createAdminSessionToken,
  getCurrentAdmin,
  sanitizeAdminAccount,
  verifyPassword,
} from "@/lib/auth";
import { appendAuditLog, readDb, updateDb } from "@/lib/store";

export async function GET() {
  const admin = await getCurrentAdmin();
  return NextResponse.json({ admin });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
      totp?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const totp = (body.totp || "").trim();

    const db = readDb();
    const adminAccount = (db.admins || []).find(
      (a) => a.email.trim().toLowerCase() === email
    );

    if (!adminAccount || !verifyPassword(password, adminAccount.password_hash)) {
      return NextResponse.json(
        { error: "Email resmi instansi atau kata sandi Admin tidak sesuai." },
        { status: 401 }
      );
    }

    if (!adminAccount.active) {
      return NextResponse.json(
        { error: "Akun Admin ini sedang dinonaktifkan." },
        { status: 403 }
      );
    }

    if (!/^\d{6}$/.test(totp) || totp !== adminAccount.totp_code) {
      return NextResponse.json(
        { error: "Kode verifikasi 2FA (Authenticator) 6 digit tidak valid." },
        { status: 401 }
      );
    }

    updateDb((state) => {
      appendAuditLog(state, {
        admin_email: adminAccount.email,
        action: "LOGIN_ADMIN",
        entity: `AdminSession:${adminAccount.id}`,
        before_value: "unauthenticated",
        after_value: "authenticated (2FA verified)",
        ip_address: req.headers.get("x-forwarded-for") || "127.0.0.1",
      });
    });

    const token = createAdminSessionToken(adminAccount.email);
    const res = NextResponse.json({
      ok: true,
      admin: sanitizeAdminAccount(adminAccount),
    });
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Autentikasi admin gagal." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}

