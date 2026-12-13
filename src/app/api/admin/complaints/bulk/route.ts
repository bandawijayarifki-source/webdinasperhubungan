import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { appendAuditLog, isStatusAllowedForAdmin, updateDb } from "@/lib/store";
import { ComplaintStatus } from "@/lib/types";

export async function POST(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus Super Admin Dishub." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      corridor: string;
      kecamatan: string;
      status: ComplaintStatus;
      field_team_id?: string;
      note_public?: string;
      note_internal?: string;
    };

    if (!body.corridor || !body.kecamatan) {
      return NextResponse.json(
        { error: "Ruas lokasi dan kecamatan wajib dipilih." },
        { status: 400 }
      );
    }

    const nextStatus = body.status || "Diteruskan ke Petugas";
    if (!isStatusAllowedForAdmin(nextStatus) || nextStatus === "Selesai" || nextStatus === "Ditolak") {
      return NextResponse.json(
        { error: "Tindak lanjut massal hanya mendukung status proses (Diverifikasi, Diteruskan ke Petugas, Dalam Penanganan, atau Menunggu Validasi)." },
        { status: 400 }
      );
    }

    const result = updateDb((db) => {
      const team = body.field_team_id
        ? db.field_teams.find((t) => t.id === body.field_team_id)
        : undefined;
      const now = new Date().toISOString();
      const updatedTickets: string[] = [];

      for (const c of db.complaints) {
        if (
          c.kecamatan === body.kecamatan &&
          c.road_corridor === body.corridor &&
          !["Selesai", "Ditolak", "Duplikat", "Draf"].includes(c.status)
        ) {
          const prevStatus = c.status;
          c.status = nextStatus;
          c.updated_at = now;
          if (team) {
            c.assignment = {
              id: `asg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              complaint_id: c.id,
              field_team_id: team.id,
              field_team_name: team.name,
              assigned_at: now,
              target_at: c.sla_deadline,
              note:
                body.note_internal ||
                `Disposisi terpadu titik rawan berulang (${body.corridor}).`,
            };
          }
          c.timeline.push({
            id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            complaint_id: c.id,
            status: nextStatus,
            note_public:
              body.note_public?.trim() ||
              `Laporan di lokasi rawan ${body.corridor} ditindaklanjuti terpadu oleh ${
                team?.name || "Tim Operasional Dishub"
              }.`,
            note_internal: body.note_internal?.trim() || undefined,
            actor_name: admin.nama,
            actor_role: "Super Admin Dishub",
            created_at: now,
          });
          updatedTickets.push(c.ticket_number);
          appendAuditLog(db, {
            admin_email: admin.email,
            action: "BULK_HOTSPOT_ACTION",
            entity: `Complaint:${c.ticket_number}`,
            before_value: prevStatus,
            after_value: `${nextStatus} (${body.corridor}${team ? ` • ${team.name}` : ""})`,
            ip_address: req.headers.get("x-forwarded-for") || "127.0.0.1",
          });
        }
      }

      return { updatedTickets };
    });

    if (result.updatedTickets.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada laporan aktif yang menunggu tindak lanjut pada lokasi tersebut." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      count: result.updatedTickets.length,
      tickets: result.updatedTickets,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses tindak lanjut massal lokasi." },
      { status: 400 }
    );
  }
}

