import { NextRequest, NextResponse } from "next/server";
import {
  getCurrentAdmin,
  hashPassword,
  sanitizeAdminAccount,
  sanitizeCitizenUser,
} from "@/lib/auth";
import { appendAuditLog, readDb, updateDb } from "@/lib/store";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus Super Admin Dishub." }, { status: 401 });
  }
  const db = readDb();
  const complaintCountByUser = new Map<string, number>();
  for (const c of db.complaints) {
    complaintCountByUser.set(c.user_id, (complaintCountByUser.get(c.user_id) ?? 0) + 1);
  }

  return NextResponse.json({
    field_teams: db.field_teams,
    categories: db.categories,
    regions: db.regions,
    contents: db.contents,
    admins: (db.admins || []).map(sanitizeAdminAccount),
    users: db.users.map((u) => ({
      ...sanitizeCitizenUser(u),
      complaint_count: complaintCountByUser.get(u.id) ?? 0,
    })),
    help_tickets: db.help_tickets,
  });
}

export async function POST(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus Super Admin Dishub." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      entity: "field_team" | "category" | "region" | "content" | "admin";
      payload: Record<string, unknown>;
    };

    const result = updateDb((db) => {
      const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
      const now = new Date().toISOString();

      if (body.entity === "field_team") {
        const name = String(body.payload.name || "").trim();
        const area = String(body.payload.area || "").trim();
        const contact = String(body.payload.contact || "").trim();
        const specialty = String(body.payload.specialty || "Operasional Lapangan").trim();
        if (!name || !area || !contact) return { error: "Nama tim, wilayah, dan kontak wajib diisi." };

        const team = {
          id: `team-${Date.now()}`,
          name,
          area,
          contact,
          specialty,
          active: true,
        };
        db.field_teams.push(team);
        appendAuditLog(db, {
          admin_email: admin.email,
          action: "CREATE_FIELD_TEAM",
          entity: `FieldTeam:${team.id}`,
          before_value: "-",
          after_value: `${team.name} (${team.area})`,
          ip_address: ip,
        });
        return { item: team };
      }

      if (body.entity === "category") {
        const name = String(body.payload.name || "").trim();
        const description = String(body.payload.description || "").trim();
        const sla_hours = Number(body.payload.sla_hours || 24);
        if (!name) return { error: "Nama kategori wajib diisi." };

        const slug = name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        const cat = {
          id: `cat-${Date.now()}`,
          slug,
          name,
          short_name: name.slice(0, 24),
          description: description || name,
          sla_hours,
          active: true,
        };
        db.categories.push(cat);
        appendAuditLog(db, {
          admin_email: admin.email,
          action: "CREATE_CATEGORY",
          entity: `Category:${cat.id}`,
          before_value: "-",
          after_value: cat.name,
          ip_address: ip,
        });
        return { item: cat };
      }

      if (body.entity === "region") {
        const kecamatan = String(body.payload.kecamatan || "").trim();
        const kelurahan_count = Number(body.payload.kelurahan_count || 5);
        const sample_corridors = String(body.payload.sample_corridors || "").trim();
        if (!kecamatan) return { error: "Nama kecamatan wajib diisi." };

        const region = {
          id: `reg-${Date.now()}`,
          kecamatan,
          kelurahan_count,
          latitude: -5.42,
          longitude: 105.26,
          sample_corridors,
          active: true,
        };
        db.regions.push(region);
        appendAuditLog(db, {
          admin_email: admin.email,
          action: "CREATE_REGION",
          entity: `Region:${region.id}`,
          before_value: "-",
          after_value: `${region.kecamatan} (${region.kelurahan_count} Kel.)`,
          ip_address: ip,
        });
        return { item: region };
      }

      if (body.entity === "content") {
        const type = (body.payload.type as "pengumuman" | "faq" | "kanal") || "pengumuman";
        const title = String(body.payload.title || "").trim();
        const textBody = String(body.payload.body || "").trim();
        const meta = String(body.payload.meta || "").trim();
        if (!title || !textBody) return { error: "Judul dan isi konten wajib diisi." };

        const content = {
          id: `cnt-${Date.now()}`,
          type,
          title,
          body: textBody,
          meta,
          status: "published" as const,
          published_at: now,
        };
        db.contents.unshift(content);
        appendAuditLog(db, {
          admin_email: admin.email,
          action: "CREATE_KONTEN",
          entity: `PublicContent:${content.id}`,
          before_value: "-",
          after_value: `${type}: ${title}`,
          ip_address: ip,
        });
        return { item: content };
      }

      if (body.entity === "admin") {
        const nama = String(body.payload.nama || "").trim();
        const email = String(body.payload.email || "").trim().toLowerCase();
        const role_label = String(body.payload.role_label || "Admin Operasional Dishub").trim();
        const password = String(body.payload.password || "");
        const totp_code = String(body.payload.totp_code || "").trim();

        if (nama.length < 3) {
          return { error: "Nama admin wajib diisi minimal 3 karakter." };
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return { error: "Format email admin tidak valid." };
        }
        if (password.length < 8) {
          return { error: "Kata sandi admin minimal 8 karakter." };
        }
        if (!/^\d{6}$/.test(totp_code)) {
          return { error: "Kode 2FA admin harus 6 digit angka." };
        }
        db.admins = db.admins || [];
        if (db.admins.some((a) => a.email.trim().toLowerCase() === email)) {
          return { error: "Email admin sudah terdaftar." };
        }

        const newAdmin = {
          id: `admin-${Date.now()}`,
          nama,
          email,
          role_label,
          password_hash: hashPassword(password),
          totp_code,
          active: true,
          created_at: now,
        };
        db.admins.push(newAdmin);
        appendAuditLog(db, {
          admin_email: admin.email,
          action: "CREATE_ADMIN",
          entity: `AdminAccount:${newAdmin.id}`,
          before_value: "-",
          after_value: `${newAdmin.nama} (${newAdmin.email})`,
          ip_address: ip,
        });
        return { item: sanitizeAdminAccount(newAdmin) };
      }

      return { error: "Entitas tidak valid." };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan data master." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus Super Admin Dishub." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      entity: "field_team" | "category" | "content" | "user" | "admin";
      id: string;
      updates: Record<string, unknown>;
    };

    const result = updateDb((db) => {
      const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";

      if (body.entity === "field_team") {
        const team = db.field_teams.find((t) => t.id === body.id);
        if (!team) return { error: "Tim lapangan tidak ditemukan." };
        const before = `${team.name} (active=${team.active})`;
        if (typeof body.updates.name === "string") team.name = body.updates.name;
        if (typeof body.updates.area === "string") team.area = body.updates.area;
        if (typeof body.updates.contact === "string") team.contact = body.updates.contact;
        if (typeof body.updates.active === "boolean") team.active = body.updates.active;
        appendAuditLog(db, {
          admin_email: admin.email,
          action: "UPDATE_FIELD_TEAM",
          entity: `FieldTeam:${team.id}`,
          before_value: before,
          after_value: `${team.name} (active=${team.active})`,
          ip_address: ip,
        });
        return { item: team };
      }

      if (body.entity === "category") {
        const cat = db.categories.find((c) => c.id === body.id);
        if (!cat) return { error: "Kategori tidak ditemukan." };
        const before = `${cat.name} (active=${cat.active})`;
        if (typeof body.updates.active === "boolean") cat.active = body.updates.active;
        if (typeof body.updates.name === "string") cat.name = body.updates.name;
        appendAuditLog(db, {
          admin_email: admin.email,
          action: "UPDATE_CATEGORY",
          entity: `Category:${cat.id}`,
          before_value: before,
          after_value: `${cat.name} (active=${cat.active})`,
          ip_address: ip,
        });
        return { item: cat };
      }

      if (body.entity === "content") {
        const item = db.contents.find((c) => c.id === body.id);
        if (!item) return { error: "Konten tidak ditemukan." };
        const before = item.status;
        if (body.updates.status === "published" || body.updates.status === "draft") {
          item.status = body.updates.status;
        }
        if (typeof body.updates.title === "string") item.title = body.updates.title;
        if (typeof body.updates.body === "string") item.body = body.updates.body;
        appendAuditLog(db, {
          admin_email: admin.email,
          action: "UPDATE_KONTEN",
          entity: `PublicContent:${item.id}`,
          before_value: before,
          after_value: `${item.status} — ${item.title}`,
          ip_address: ip,
        });
        return { item };
      }

      if (body.entity === "user") {
        const user = db.users.find((u) => u.id === body.id);
        if (!user) return { error: "Akun masyarakat tidak ditemukan." };
        const before = user.status_verifikasi;
        if (
          body.updates.status_verifikasi === "verified" ||
          body.updates.status_verifikasi === "suspended"
        ) {
          user.status_verifikasi = body.updates.status_verifikasi;
        }
        appendAuditLog(db, {
          admin_email: admin.email,
          action: "UPDATE_USER_STATUS",
          entity: `CitizenUser:${user.id}`,
          before_value: before,
          after_value: user.status_verifikasi,
          ip_address: ip,
        });
        return { item: user };
      }

      if (body.entity === "admin") {
        const target = (db.admins || []).find((a) => a.id === body.id);
        if (!target) return { error: "Akun admin tidak ditemukan." };
        if (target.id === admin.id && body.updates.active === false) {
          return { error: "Anda tidak dapat menonaktifkan akun admin yang sedang dipakai." };
        }
        const before = `active=${target.active}`;
        if (typeof body.updates.active === "boolean") target.active = body.updates.active;
        appendAuditLog(db, {
          admin_email: admin.email,
          action: "UPDATE_ADMIN_STATUS",
          entity: `AdminAccount:${target.id}`,
          before_value: before,
          after_value: `active=${target.active}`,
          ip_address: ip,
        });
        return { item: sanitizeAdminAccount(target) };
      }

      return { error: "Entitas tidak valid." };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui data." }, { status: 400 });
  }
}

