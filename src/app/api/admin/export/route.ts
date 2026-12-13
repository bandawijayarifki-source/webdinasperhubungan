import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { appendAuditLog, updateDb } from "@/lib/store";

export async function GET(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus Super Admin Dishub." }, { status: 401 });
  }

  const format = req.nextUrl.searchParams.get("format") || "csv";
  const statusFilter = req.nextUrl.searchParams.get("status") || "all";

  const rows = updateDb((db) => {
    const usersById = new Map(db.users.map((u) => [u.id, u]));
    const items = db.complaints.filter((c) => statusFilter === "all" || c.status === statusFilter);
    appendAuditLog(db, {
      admin_email: admin.email,
      action: "EXPORT_LAPORAN",
      entity: `Export:${format.toUpperCase()}`,
      before_value: "-",
      after_value: `Ekspor ${items.length} laporan (filter status=${statusFilter})`,
      ip_address: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });
    return items.map((c) => {
      const u = usersById.get(c.user_id);
      return {
        ticket_number: c.ticket_number,
        created_at: c.created_at,
        category: c.category_name,
        kecamatan: c.kecamatan,
        address: c.address,
        status: c.status,
        reporter_name: u?.nama || "-",
        reporter_phone: u?.no_hp || "-",
        assigned_team: c.assignment?.field_team_name || "-",
        description: c.description,
      };
    });
  });

  const header = [
    "Nomor Laporan",
    "Tanggal Masuk",
    "Kategori",
    "Kecamatan",
    "Alamat/Patokan",
    "Status",
    "Pelapor",
    "No HP",
    "Tim Lapangan",
    "Uraian",
  ];

  const escapeCsv = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  const csvBody = [
    header.map(escapeCsv).join(","),
    ...rows.map((r) =>
      [
        r.ticket_number,
        r.created_at,
        r.category,
        r.kecamatan,
        r.address,
        r.status,
        r.reporter_name,
        r.reporter_phone,
        r.assigned_team,
        r.description,
      ]
        .map(escapeCsv)
        .join(",")
    ),
  ].join("\r\n");

  const bom = "\uFEFF";
  const ext = format === "excel" ? "xls" : "csv";
  const contentType =
    format === "excel"
      ? "application/vnd.ms-excel; charset=utf-8"
      : "text/csv; charset=utf-8";

  return new NextResponse(bom + csvBody, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="laporan-laporparkir-bl-${new Date().toISOString().slice(0, 10)}.${ext}"`,
    },
  });
}

