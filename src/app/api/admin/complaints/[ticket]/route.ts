import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { appendAuditLog, isStatusAllowedForAdmin, updateDb } from "@/lib/store";
import { ComplaintStatus } from "@/lib/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ ticket: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus Super Admin Dishub." }, { status: 401 });
  }

  const { ticket } = await context.params;
  const cleanTicket = decodeURIComponent(ticket).trim().toUpperCase();

  try {
    const body = (await req.json()) as {
      status?: ComplaintStatus;
      note_public?: string;
      note_internal?: string;
      instruction?: string;
      actor_role?: "Super Admin Dishub" | "Petugas Lapangan";
      field_team_id?: string;
      target_at?: string;
      duplicate_of?: string;
      rejection_reason?: string;
      clarification_request?: string;
      followup_media?: Array<{
        file_name: string;
        data_url: string;
        mime_type: string;
        file_size: number;
      }>;
    };

    if (!body.status || !isStatusAllowedForAdmin(body.status)) {
      return NextResponse.json({ error: "Status tindak lanjut tidak valid." }, { status: 400 });
    }

    const nextStatus = body.status;
    const notePublic = (body.note_public || "").trim();
    const noteInternal = (body.note_internal || "").trim();
    const instruction = (body.instruction || "").trim();

    if (nextStatus === "Ditolak" && !(body.rejection_reason || notePublic).trim()) {
      return NextResponse.json(
        { error: "Penolakan laporan wajib menyertakan alasan yang dapat dipahami pelapor." },
        { status: 400 }
      );
    }

    if (nextStatus === "Duplikat" && !(body.duplicate_of || "").trim()) {
      return NextResponse.json(
        { error: "Penandaan duplikat wajib mencantumkan nomor laporan utama." },
        { status: 400 }
      );
    }

    const result = updateDb((db) => {
      const idx = db.complaints.findIndex((c) => c.ticket_number.toUpperCase() === cleanTicket);
      if (idx === -1) {
        return { error: "Laporan pengaduan tidak ditemukan.", status: 404 as const };
      }

      const complaint = db.complaints[idx];
      const previousStatus = complaint.status;
      const now = new Date().toISOString();

      if (Array.isArray(body.followup_media)) {
        for (const m of body.followup_media) {
          complaint.media.push({
            id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            complaint_id: complaint.id,
            file_name: m.file_name,
            data_url: m.data_url,
            mime_type: m.mime_type,
            file_size: m.file_size,
            kind: "followup",
            uploaded_at: now,
          });
        }
      }

      let assignedTeamName = complaint.assignment?.field_team_name;
      if (body.field_team_id) {
        const team = db.field_teams.find((t) => t.id === body.field_team_id);
        if (team) {
          assignedTeamName = team.name;
          complaint.assignment = {
            id: complaint.assignment?.id || `asg-${Date.now()}`,
            complaint_id: complaint.id,
            field_team_id: team.id,
            field_team_name: team.name,
            assigned_at: now,
            target_at: body.target_at || complaint.sla_deadline,
            note: instruction || noteInternal || complaint.assignment?.note || "Penugasan oleh Super Admin Dishub.",
            instruction: instruction || complaint.assignment?.instruction || undefined,
          };
        }
      } else if (instruction && complaint.assignment) {
        complaint.assignment.instruction = instruction;
        complaint.assignment.note = instruction;
      }

      if (nextStatus === "Diteruskan ke Petugas" && !complaint.assignment?.field_team_id) {
        return {
          error: "Pilih tim petugas lapangan yang sesuai terlebih dahulu sebelum meneruskan laporan.",
          status: 400 as const,
        };
      }

      if (nextStatus === "Ditolak") {
        complaint.rejection_reason = (body.rejection_reason || notePublic).trim();
      }
      if (nextStatus === "Perlu Dilengkapi") {
        complaint.clarification_request = (body.clarification_request || notePublic).trim();
      }
      if (nextStatus === "Duplikat") {
        complaint.duplicate_of = (body.duplicate_of || "").trim().toUpperCase();
      }

      complaint.status = nextStatus;
      complaint.updated_at = now;
      if (nextStatus === "Selesai" || nextStatus === "Ditolak") {
        complaint.is_overdue = false;
      }

      const defaultPublicNotes: Partial<Record<ComplaintStatus, string>> = {
        Baru: "Laporan baru diterima dan menunggu pemeriksaan admin Dishub.",
        Diverifikasi: "Foto bukti, kronologi, dan lokasi laporan telah diverifikasi oleh Admin Dishub.",
        "Diteruskan ke Petugas": assignedTeamName
          ? `Laporan dan instruksi penugasan telah diteruskan kepada ${assignedTeamName}.`
          : "Laporan diteruskan kepada tim petugas lapangan Dishub.",
        "Dalam Penanganan": assignedTeamName
          ? `${assignedTeamName} sedang melakukan penanganan di lokasi kejadian.`
          : "Petugas lapangan sedang melakukan penanganan di lokasi.",
        "Menunggu Validasi":
          "Penanganan lapangan selesai dilakukan petugas beserta dokumentasi.",
        Verifikasi: "Laporan telah diteruskan untuk penanganan Dishub.",
        Koordinasi: "Laporan sedang dikoordinasikan dengan bidang teknis terkait.",
        Disposisi: assignedTeamName
          ? `Laporan didisposisikan ke ${assignedTeamName}.`
          : "Laporan didisposisikan ke tim lapangan Dishub.",
        Proses: "Tim Dishub sedang memproses penanganan laporan di lapangan.",
        "Tindak Lanjut": "Penindakan dan tindak lanjut lapangan sedang berlangsung.",
        Validasi: "Dokumentasi penanganan lapangan telah dicatat.",
        Selesai: assignedTeamName
          ? `Penanganan di lokasi telah diselesaikan oleh ${assignedTeamName} beserta dokumentasi foto.`
          : "Penanganan laporan di lokasi telah diselesaikan beserta dokumentasi foto petugas.",
        Ditolak: complaint.rejection_reason || "Laporan tidak dapat diproses.",
        "Perlu Dilengkapi":
          complaint.clarification_request || "Mohon lengkapi informasi tambahan pada laporan Anda.",
        Duplikat: `Laporan ditautkan sebagai duplikat dari laporan utama ${complaint.duplicate_of}.`,
      };

      const timelineInternal = [
        instruction ? `Instruksi petugas: ${instruction}` : "",
        noteInternal,
      ]
        .filter(Boolean)
        .join(" | ");

      const actorRole =
        body.actor_role === "Petugas Lapangan"
          ? "Petugas Lapangan"
          : "Super Admin Dishub";
      const actorName =
        actorRole === "Petugas Lapangan"
          ? assignedTeamName || "Petugas Lapangan Dishub"
          : admin.nama;

      complaint.timeline.push({
        id: `tl-${Date.now()}`,
        complaint_id: complaint.id,
        status: nextStatus,
        note_public: notePublic || defaultPublicNotes[nextStatus] || `Status diperbarui ke ${nextStatus}.`,
        note_internal: timelineInternal || undefined,
        actor_name: actorName,
        actor_role: actorRole,
        created_at: now,
      });

      appendAuditLog(db, {
        admin_email: admin.email,
        action: nextStatus === "Ditolak" ? "REJECT_COMPLAINT" : "UPDATE_STATUS",
        entity: `Complaint:${complaint.ticket_number}`,
        before_value: previousStatus,
        after_value: `${nextStatus}${assignedTeamName ? ` (${assignedTeamName})` : ""}`,
        ip_address: req.headers.get("x-forwarded-for") || "127.0.0.1",
      });

      return { complaint };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ ok: true, complaint: result.complaint });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui status laporan." }, { status: 400 });
  }
}

