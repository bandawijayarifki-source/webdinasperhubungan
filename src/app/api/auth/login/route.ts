import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  CITIZEN_COOKIE,
  createAdminSessionToken,
  createCitizenSessionToken,
  normalizePhone,
  sanitizeAdminAccount,
  sanitizeCitizenUser,
  verifyPassword,
} from "@/lib/auth";
import { appendAuditLog, readDb, updateDb } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      identifier?: string;
      password?: string;
      totp?: string;
      portalMode?: "citizen" | "admin";
    };

    const rawIdentifier = (body.identifier || "").trim();
    const password = body.password || "";
    const totp = (body.totp || "").trim();
    const portalMode = body.portalMode;

    if (!rawIdentifier || !password) {
      return NextResponse.json(
        { error: "Email atau nomor HP dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const db = readDb();
    const lowerEmail = rawIdentifier.toLowerCase();

    // Check admin accounts first when in admin mode or when email matches an admin account
    const adminAccount = (db.admins || []).find(
      (a) => a.email.trim().toLowerCase() === lowerEmail
    );

    if (portalMode === "admin" || adminAccount) {
      if (!adminAccount || !verifyPassword(password, adminAccount.password_hash)) {
        return NextResponse.json(
          { error: "Email resmi instansi atau kata sandi Admin tidak sesuai." },
          { status: 401 }
        );
      }
      if (!adminAccount.active) {
        return NextResponse.json(
          { error: "Akun Admin ini sedang dinonaktifkan oleh pengelola sistem." },
          { status: 403 }
        );
      }

      if (!totp) {
        return NextResponse.json({
          ok: false,
          requires2FA: true,
          role: "admin",
          adminEmail: adminAccount.email,
          adminNama: adminAccount.nama,
        });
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
          after_value: "authenticated via unified portal (2FA verified)",
          ip_address: req.headers.get("x-forwarded-for") || "127.0.0.1",
        });
      });

      const token = createAdminSessionToken(adminAccount.email);
      const res = NextResponse.json({
        ok: true,
        role: "admin",
        admin: sanitizeAdminAccount(adminAccount),
        redirectTo: "/admin",
      });
      res.cookies.set(ADMIN_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 12,
      });
      return res;
    }

    const normalizedPhone = normalizePhone(rawIdentifier);
    const user = db.users.find(
      (u) =>
        (u.email && u.email.trim().toLowerCase() === lowerEmail) ||
        (normalizedPhone.length >= 8 && normalizePhone(u.no_hp) === normalizedPhone)
    );

    if (!user) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan. Periksa kembali email/nomor HP Anda." },
        { status: 401 }
      );
    }

    if (user.status_verifikasi === "suspended") {
      return NextResponse.json(
        {
          error:
            "Akun Anda sedang dinonaktifkan sementara oleh Super Admin Dishub. Hubungi Pusat Bantuan.",
        },
        { status: 403 }
      );
    }

    if (!user.password_hash) {
      return NextResponse.json(
        {
          error:
            "Akun ini belum menggunakan kata sandi. Silakan masuk menggunakan Akun Google atau daftar akun baru.",
        },
        { status: 400 }
      );
    }

    if (!verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: "Kata sandi tidak sesuai." }, { status: 401 });
    }

    const token = createCitizenSessionToken(user.id);
    const res = NextResponse.json({
      ok: true,
      role: "citizen",
      user: sanitizeCitizenUser(user),
      needsProfileCompletion: !user.profile_completed,
    });
    res.cookies.set(CITIZEN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Proses masuk gagal." }, { status: 400 });
  }
}
