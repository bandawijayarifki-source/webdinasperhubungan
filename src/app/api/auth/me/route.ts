import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  CITIZEN_COOKIE,
  getCurrentAdmin,
  getCurrentCitizen,
  normalizePhone,
  sanitizeCitizenUser,
} from "@/lib/auth";
import { updateDb } from "@/lib/store";

export async function GET() {
  const [user, admin] = await Promise.all([getCurrentCitizen(), getCurrentAdmin()]);
  return NextResponse.json({ user, admin });
}

export async function PATCH(req: NextRequest) {
  const current = await getCurrentCitizen();
  if (!current) {
    return NextResponse.json({ error: "Silakan masuk akun terlebih dahulu." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      nama?: string;
      no_hp?: string;
      email?: string;
      avatar_url?: string;
      kecamatan?: string;
      kelurahan?: string;
      alamat?: string;
      jenis_kelamin?: "Laki-laki" | "Perempuan" | "";
      tanggal_lahir?: string;
      pekerjaan?: string;
      privacy_accepted?: boolean;
    };

    const nama = (body.nama ?? current.nama).trim();
    const no_hp = normalizePhone(body.no_hp ?? current.no_hp);
    const email = (body.email ?? current.email ?? "").trim().toLowerCase();
    const avatar_url =
      body.avatar_url !== undefined ? body.avatar_url.trim() : (current.avatar_url ?? "");
    const kecamatan = (body.kecamatan ?? current.kecamatan ?? "").trim();
    const kelurahan = (body.kelurahan ?? current.kelurahan ?? "").trim();
    const alamat = (body.alamat ?? current.alamat ?? "").trim();
    const jenis_kelamin = body.jenis_kelamin ?? current.jenis_kelamin ?? "";
    const tanggal_lahir = (body.tanggal_lahir ?? current.tanggal_lahir ?? "").trim();
    const pekerjaan = (body.pekerjaan ?? current.pekerjaan ?? "").trim();
    const privacyAccepted = body.privacy_accepted ?? current.privacy_accepted;

    if (nama.length < 3) {
      return NextResponse.json({ error: "Nama lengkap minimal 3 karakter." }, { status: 400 });
    }
    if (no_hp && !/^08\d{8,12}$/.test(no_hp)) {
      return NextResponse.json(
        { error: "Format nomor HP tidak valid (gunakan awalan 08, 10–14 digit)." },
        { status: 400 }
      );
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Format alamat email tidak valid." },
        { status: 400 }
      );
    }
    if (avatar_url) {
      if (!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(avatar_url)) {
        return NextResponse.json(
          { error: "Format foto profil harus berupa gambar JPG, PNG, atau WEBP." },
          { status: 400 }
        );
      }
      if (avatar_url.length > 900_000) {
        return NextResponse.json(
          { error: "Ukuran foto profil terlalu besar setelah diproses. Pilih foto lain." },
          { status: 400 }
        );
      }
    }
    if (alamat && alamat.length < 5) {
      return NextResponse.json(
        { error: "Alamat domisili minimal 5 karakter jika diisi." },
        { status: 400 }
      );
    }
    if (!privacyAccepted) {
      return NextResponse.json(
        { error: "Anda harus menyetujui Kebijakan Privasi dan Ketentuan Layanan." },
        { status: 400 }
      );
    }

    const updated = updateDb((db) => {
      const idx = db.users.findIndex((u) => u.id === current.id);
      if (idx === -1) return null;
      db.users[idx] = {
        ...db.users[idx],
        nama,
        no_hp: no_hp || db.users[idx].no_hp,
        email,
        avatar_url,
        kecamatan,
        kelurahan,
        alamat,
        jenis_kelamin,
        tanggal_lahir,
        pekerjaan,
        privacy_accepted: true,
        profile_completed: true,
      };
      return sanitizeCitizenUser(db.users[idx]);
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan profil." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const role = req.nextUrl.searchParams.get("role");
  const res = NextResponse.json({ ok: true });
  if (role !== "admin") {
    res.cookies.delete(CITIZEN_COOKIE);
  }
  if (role !== "citizen") {
    res.cookies.delete(ADMIN_COOKIE);
  }
  return res;
}
