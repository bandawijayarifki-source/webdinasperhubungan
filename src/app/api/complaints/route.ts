import { NextRequest, NextResponse } from "next/server";
import { getCurrentCitizen } from "@/lib/auth";
import { generateTicketNumber, readDb, toPublicComplaint, updateDb } from "@/lib/store";
import { Complaint, LocationSource, PrivacyLevel } from "@/lib/types";

export async function GET(req: NextRequest) {
  const mine = req.nextUrl.searchParams.get("mine");
  const db = readDb();

  if (mine === "1") {
    const citizen = await getCurrentCitizen();
    if (!citizen) {
      return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
    }
    const items = db.complaints
      .filter((c) => c.user_id === citizen.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return NextResponse.json({ complaints: items });
  }

  const publicItems = db.complaints
    .filter((c) => c.status !== "Draf")
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 10)
    .map(toPublicComplaint);

  return NextResponse.json({ complaints: publicItems });
}

export async function POST(req: NextRequest) {
  const citizen = await getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Silakan masuk akun masyarakat sebelum membuat laporan." },
      { status: 401 }
    );
  }
  if (!citizen.profile_completed) {
    return NextResponse.json(
      { error: "Lengkapi data diri Anda terlebih dahulu sebelum mengirim laporan." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      category_id?: string;
      description?: string;
      incident_time?: string;
      kecamatan?: string;
      address?: string;
      latitude?: number;
      longitude?: number;
      location_source?: LocationSource;
      location_accuracy_m?: number;
      location_shared_at?: string;
      privacy_level?: PrivacyLevel;
      truth_confirmed?: boolean;
      media?: Array<{
        file_name: string;
        data_url: string;
        mime_type: string;
        file_size: number;
      }>;
    };

    const description = (body.description || "").trim();
    const kecamatan = (body.kecamatan || "").trim();
    const address = (body.address || "").trim();
    const mediaList = Array.isArray(body.media) ? body.media : [];

    if (!body.category_id) {
      return NextResponse.json({ error: "Kategori pengaduan wajib dipilih." }, { status: 400 });
    }
    if (description.length < 20 || description.length > 1000) {
      return NextResponse.json(
        { error: "Uraian kejadian wajib diisi antara 20 hingga 1.000 karakter." },
        { status: 400 }
      );
    }
    if (mediaList.length < 1 || mediaList.length > 5) {
      return NextResponse.json(
        { error: "Unggah minimal 1 foto dan maksimal 5 foto bukti lapangan." },
        { status: 400 }
      );
    }
    if (!kecamatan || address.length < 5) {
      return NextResponse.json(
        { error: "Kecamatan dan alamat/patokan lokasi wajib diisi." },
        { status: 400 }
      );
    }
    if (!body.incident_time) {
      return NextResponse.json({ error: "Tanggal dan waktu kejadian wajib diisi." }, { status: 400 });
    }
    if (!body.truth_confirmed) {
      return NextResponse.json(
        { error: "Anda harus menyetujui pernyataan kebenaran dan bukan kondisi darurat." },
        { status: 400 }
      );
    }

    const created = updateDb((db) => {
      const cat = db.categories.find((c) => c.id === body.category_id && c.active);
      if (!cat) {
        return { error: "Kategori pengaduan tidak ditemukan atau tidak aktif." };
      }

      const now = new Date();
      const ticketNumber = generateTicketNumber(db);
      const complaintId = `cmp-${Date.now()}`;
      const slaDeadline = new Date(now.getTime() + cat.sla_hours * 3600 * 1000).toISOString();

      const roadMatch = address.match(/(Jl\.?\s+[^,(\n]+)/i);
      const roadCorridor = roadMatch ? roadMatch[1].trim() : `Area ${kecamatan}`;

      const locationSource: LocationSource =
        body.location_source === "sherlok_gps" ? "sherlok_gps" : "manual_pin";
      const locationAccuracy =
        typeof body.location_accuracy_m === "number" &&
        Number.isFinite(body.location_accuracy_m) &&
        body.location_accuracy_m > 0
          ? Math.round(body.location_accuracy_m)
          : undefined;
      const locationSharedAt =
        locationSource === "sherlok_gps"
          ? typeof body.location_shared_at === "string" && body.location_shared_at
            ? body.location_shared_at
            : now.toISOString()
          : undefined;

      const complaint: Complaint = {
        id: complaintId,
        ticket_number: ticketNumber,
        user_id: citizen.id,
        category_id: cat.id,
        category_name: cat.name,
        description,
        incident_time: body.incident_time!,
        kecamatan,
        address,
        road_corridor: roadCorridor,
        latitude:
          typeof body.latitude === "number" && Number.isFinite(body.latitude)
            ? body.latitude
            : -5.4201,
        longitude:
          typeof body.longitude === "number" && Number.isFinite(body.longitude)
            ? body.longitude
            : 105.258,
        location_source: locationSource,
        ...(locationAccuracy !== undefined ? { location_accuracy_m: locationAccuracy } : {}),
        ...(locationSharedAt ? { location_shared_at: locationSharedAt } : {}),
        privacy_level: body.privacy_level === "private" ? "private" : "public",
        status: "Baru",
        sla_deadline: slaDeadline,
        media: mediaList.map((m, idx) => ({
          id: `med-${Date.now()}-${idx}`,
          complaint_id: complaintId,
          file_name: m.file_name,
          data_url: m.data_url,
          mime_type: m.mime_type,
          file_size: m.file_size,
          kind: "evidence",
          uploaded_at: now.toISOString(),
        })),
        timeline: [
          {
            id: `tl-${Date.now()}`,
            complaint_id: complaintId,
            status: "Baru",
            note_public: `Laporan diterima sistem dengan nomor laporan ${ticketNumber}.${
              locationSource === "sherlok_gps"
                ? " (Titik Sherlok GPS langsung terlampir)."
                : ""
            }${body.privacy_level === "private" ? " (Mode Laporan Privat aktif)." : ""}`,
            actor_name: "Sistem LAPORPARKIR BL",
            actor_role: "Sistem",
            created_at: now.toISOString(),
          },
        ],
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      };

      db.complaints.unshift(complaint);
      return { complaint };
    });

    if ("error" in created) {
      return NextResponse.json({ error: created.error }, { status: 400 });
    }

    return NextResponse.json({ ok: true, complaint: created.complaint }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal mengirim pengaduan." }, { status: 400 });
  }
}

