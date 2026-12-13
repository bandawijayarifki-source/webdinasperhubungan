import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin, getCurrentCitizen } from "@/lib/auth";
import { readDb, toPublicComplaint, updateDb } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ ticket: string }> }
) {
  const { ticket } = await context.params;
  const cleanTicket = decodeURIComponent(ticket).trim().toUpperCase();
  const db = readDb();
  const complaint = db.complaints.find((c) => c.ticket_number.toUpperCase() === cleanTicket);

  if (!complaint) {
    return NextResponse.json(
      { error: `Nomor laporan ${cleanTicket} tidak ditemukan dalam sistem LAPORPARKIR BL.` },
      { status: 404 }
    );
  }

  const citizen = await getCurrentCitizen();
  const admin = await getCurrentAdmin();
  const isOwner = Boolean(citizen && citizen.id === complaint.user_id);

  if (admin || isOwner) {
    const reporter = db.users.find((u) => u.id === complaint.user_id);
    return NextResponse.json({
      mode: admin ? "admin" : "owner",
      publicSummary: toPublicComplaint(complaint),
      fullDetail: complaint,
      reporterInfo: reporter
        ? {
            nama: reporter.nama,
            no_hp: reporter.no_hp,
            kecamatan: reporter.kecamatan,
          }
        : null,
    });
  }

  return NextResponse.json({
    mode: "public",
    publicSummary: toPublicComplaint(complaint),
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ ticket: string }> }
) {
  const citizen = await getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Autentikasi masyarakat diperlukan." }, { status: 401 });
  }

  const { ticket } = await context.params;
  const cleanTicket = decodeURIComponent(ticket).trim().toUpperCase();

  try {
    const body = (await req.json()) as {
      action: "supplement" | "feedback";
      supplement_note?: string;
      media?: Array<{
        file_name: string;
        data_url: string;
        mime_type: string;
        file_size: number;
      }>;
      rating?: number;
      review?: string;
      allow_public_testimonial?: boolean;
    };

    const result = updateDb((db) => {
      const idx = db.complaints.findIndex((c) => c.ticket_number.toUpperCase() === cleanTicket);
      if (idx === -1) {
        return { error: "Laporan tidak ditemukan.", status: 404 as const };
      }
      const complaint = db.complaints[idx];
      if (complaint.user_id !== citizen.id) {
        return { error: "Anda tidak berhak mengubah laporan milik pengguna lain.", status: 403 as const };
      }

      const now = new Date().toISOString();

      if (body.action === "supplement") {
        if (complaint.status !== "Perlu Dilengkapi") {
          return {
            error: "Informasi susulan hanya dapat dikirim saat status laporan Perlu Dilengkapi.",
            status: 400 as const,
          };
        }
        const note = (body.supplement_note || "").trim();
        if (note.length < 10) {
          return {
            error: "Tuliskan keterangan tambahan minimal 10 karakter.",
            status: 400 as const,
          };
        }
        if (Array.isArray(body.media)) {
          for (const m of body.media.slice(0, 3)) {
            complaint.media.push({
              id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              complaint_id: complaint.id,
              file_name: m.file_name,
              data_url: m.data_url,
              mime_type: m.mime_type,
              file_size: m.file_size,
              kind: "evidence",
              uploaded_at: now,
            });
          }
        }
        complaint.status = "Verifikasi";
        complaint.updated_at = now;
        complaint.timeline.push({
          id: `tl-${Date.now()}`,
          complaint_id: complaint.id,
          status: "Verifikasi",
          note_public: `Pelapor mengirimkan kelengkapan informasi tambahan: "${note}"`,
          actor_name: citizen.nama,
          actor_role: "Masyarakat",
          created_at: now,
        });
        return { complaint };
      }

      if (body.action === "feedback") {
        if (complaint.status !== "Selesai") {
          return {
            error: "Penilaian hanya dapat diberikan setelah laporan berstatus Selesai.",
            status: 400 as const,
          };
        }
        const rating = Number(body.rating);
        if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
          return { error: "Rating harus bernilai 1 sampai 5.", status: 400 as const };
        }
        complaint.feedback = {
          id: `fb-${Date.now()}`,
          complaint_id: complaint.id,
          rating,
          review: (body.review || "").trim(),
          allow_public_testimonial: Boolean(body.allow_public_testimonial),
          created_at: now,
        };
        complaint.updated_at = now;
        return { complaint };
      }

      return { error: "Aksi tidak dikenali.", status: 400 as const };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, complaint: result.complaint });
  } catch {
    return NextResponse.json({ error: "Permintaan gagal diproses." }, { status: 400 });
  }
}

