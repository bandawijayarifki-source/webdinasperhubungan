import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { normalizeWorkflowStatus } from "@/lib/constants";
import { computeAdminHotspots, computeAggregatedStats, readDb } from "@/lib/store";

export async function GET(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus Super Admin Dishub." }, { status: 401 });
  }

  const db = readDb();
  const q = (req.nextUrl.searchParams.get("q") || "").trim().toLowerCase();
  const status = req.nextUrl.searchParams.get("status") || "all";
  const category = req.nextUrl.searchParams.get("category") || "all";
  const kecamatan = req.nextUrl.searchParams.get("kecamatan") || "all";
  const corridor = req.nextUrl.searchParams.get("corridor") || "all";

  const usersById = new Map(db.users.map((u) => [u.id, u]));

  const filtered = db.complaints
    .map((c) => {
      const reporter = usersById.get(c.user_id);
      return {
        ...c,
        reporter: reporter
          ? {
              id: reporter.id,
              nama: reporter.nama,
              no_hp: reporter.no_hp,
              alamat: reporter.alamat,
              kecamatan: reporter.kecamatan,
            }
          : null,
      };
    })
    .filter((c) => {
      if (status !== "all" && c.status !== status && normalizeWorkflowStatus(c.status) !== status) {
        return false;
      }
      if (category !== "all" && c.category_id !== category) return false;
      if (kecamatan !== "all" && c.kecamatan !== kecamatan) return false;
      if (corridor !== "all" && c.road_corridor !== corridor) return false;
      if (q) {
        const hay = `${c.ticket_number} ${c.reporter?.nama ?? ""} ${c.category_name} ${c.kecamatan} ${c.road_corridor} ${c.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));

  const stats = computeAggregatedStats(db);
  const hotspots = computeAdminHotspots(db);

  return NextResponse.json({
    complaints: filtered,
    stats,
    hotspots,
    fieldTeams: db.field_teams,
    categories: db.categories,
    regions: db.regions,
  });
}
