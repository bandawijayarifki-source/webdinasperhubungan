import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { BANDAR_LAMPUNG_KECAMATAN } from "./constants";
import { createDefaultSuperAdmin, createInitialSeed } from "./seed";
import {
  AdminAuditLog,
  Complaint,
  ComplaintStatus,
  DatabaseState,
  PublicComplaintSummary,
} from "./types";

const BUNDLED_DATA_DIR = path.join(process.cwd(), "data");
const BUNDLED_DB_PATH = path.join(BUNDLED_DATA_DIR, "laporparkir-db.json");
const TMP_DB_PATH = path.join(os.tmpdir(), "laporparkir-db.json");

const globalStore = globalThis as typeof globalThis & {
  __laporparkirDbCache?: DatabaseState;
  __laporparkirUseTmp?: boolean;
};

function getActiveDbPath(): string {
  if (globalStore.__laporparkirUseTmp || process.env.VERCEL === "1") {
    return TMP_DB_PATH;
  }
  return BUNDLED_DB_PATH;
}

function normalizeDatabaseState(raw: DatabaseState & { otp_sessions?: unknown; otp_inbox?: unknown }): DatabaseState {
  const { otp_sessions: _otpSessions, otp_inbox: _otpInbox, ...rest } = raw;
  void _otpSessions;
  void _otpInbox;
  const admins =
    Array.isArray(rest.admins) && rest.admins.length > 0
      ? rest.admins
      : [createDefaultSuperAdmin()];
  return {
    ...rest,
    admins,
    users: (rest.users || []).map((u) => ({
      ...u,
      identity_provider:
        (u.identity_provider as string) === "otp" ? "password" : u.identity_provider,
    })),
  };
}

function loadSeedOrBundled(): DatabaseState {
  if (fs.existsSync(BUNDLED_DB_PATH)) {
    try {
      const raw = fs.readFileSync(BUNDLED_DB_PATH, "utf8");
      return normalizeDatabaseState(JSON.parse(raw) as DatabaseState);
    } catch {
      // fall through to initial seed
    }
  }
  return createInitialSeed();
}

function ensureDbFile(): DatabaseState {
  if (globalStore.__laporparkirDbCache && getActiveDbPath() === TMP_DB_PATH) {
    return globalStore.__laporparkirDbCache;
  }

  const targetPath = getActiveDbPath();
  if (fs.existsSync(targetPath)) {
    try {
      const raw = fs.readFileSync(targetPath, "utf8");
      const parsed = normalizeDatabaseState(JSON.parse(raw) as DatabaseState);
      globalStore.__laporparkirDbCache = parsed;
      return parsed;
    } catch {
      // fall through
    }
  }

  const initial = loadSeedOrBundled();
  try {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(targetPath, JSON.stringify(initial, null, 2), "utf8");
  } catch {
    globalStore.__laporparkirUseTmp = true;
    try {
      fs.writeFileSync(TMP_DB_PATH, JSON.stringify(initial, null, 2), "utf8");
    } catch {
      // keep in memory
    }
  }
  globalStore.__laporparkirDbCache = initial;
  return initial;
}

export function readDb(): DatabaseState {
  return ensureDbFile();
}

export function writeDb(state: DatabaseState): void {
  globalStore.__laporparkirDbCache = state;
  const targetPath = getActiveDbPath();
  try {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = `${targetPath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), "utf8");
    fs.renameSync(tmpPath, targetPath);
  } catch {
    globalStore.__laporparkirUseTmp = true;
    try {
      const tmpPath = `${TMP_DB_PATH}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), "utf8");
      fs.renameSync(tmpPath, TMP_DB_PATH);
    } catch {
      // keep in globalStore memory cache on strictly read-only environments
    }
  }
}

export function updateDb<T>(updater: (db: DatabaseState) => T): T {
  const db = readDb();
  const result = updater(db);
  writeDb(db);
  return result;
}

export function generateTicketNumber(db: DatabaseState): string {
  let maxSeq = 418;
  for (const c of db.complaints) {
    const match = c.ticket_number.match(/LPB-2026-(\d+)/);
    if (match) {
      const seq = Number.parseInt(match[1], 10);
      if (seq > maxSeq) maxSeq = seq;
    }
  }
  const next = String(maxSeq + 1).padStart(5, "0");
  return `LPB-2026-${next}`;
}

export function appendAuditLog(
  db: DatabaseState,
  entry: Omit<AdminAuditLog, "id" | "created_at">
): AdminAuditLog {
  const log: AdminAuditLog = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...entry,
    created_at: new Date().toISOString(),
  };
  db.audit_logs.unshift(log);
  return log;
}

export function toPublicComplaint(c: Complaint): PublicComplaintSummary {
  const isPrivate = c.privacy_level === "private";
  const latestItem = c.timeline[c.timeline.length - 1];
  const summarySnippet = isPrivate
    ? `Laporan kategori ${c.category_name} (Detail disamarkan atas pilihan Laporan Privat pelapor).`
    : c.description.length > 150
      ? `${c.description.slice(0, 147)}...`
      : c.description;

  return {
    ticket_number: c.ticket_number,
    category_id: c.category_id,
    category_name: c.category_name,
    status: c.status,
    kecamatan: c.kecamatan,
    road_corridor: isPrivate ? `Kec. ${c.kecamatan} (Lokasi disamarkan)` : c.road_corridor,
    summary: summarySnippet,
    created_at: c.created_at,
    updated_at: c.updated_at,
    latest_public_note: latestItem?.note_public ?? "Laporan tercatat dalam sistem.",
    followup_media: c.media
      .filter((m) => m.kind === "followup")
      .map((m) => ({
        id: m.id,
        file_name: m.file_name,
        data_url: m.data_url,
        uploaded_at: m.uploaded_at,
      })),
    timeline: c.timeline.map((t) => ({
      id: t.id,
      status: t.status,
      note_public: t.note_public,
      actor_role: t.actor_role,
      created_at: t.created_at,
    })),
    feedback:
      c.feedback && c.feedback.allow_public_testimonial
        ? {
            rating: c.feedback.rating,
            review: c.feedback.review,
            created_at: c.feedback.created_at,
          }
        : undefined,
  };
}

// Historical Jan-Nov 2026 baseline simulation figures aligned with UI/UX preview
// Combined with live database complaints so every submission/action updates stats immediately.
const KECAMATAN_BASELINE: Record<string, { count: number; dominant: string }> = {
  "Tanjung Karang Pusat": { count: 315, dominant: "Parkir Liar & Bahu Jalan" },
  Kedaton: { count: 244, dominant: "Jukir Liar & Pungutan Parkir" },
  "Teluk Betung Selatan": { count: 193, dominant: "Parkir Liar & Bahu Jalan" },
  Rajabasa: { count: 177, dominant: "Angkutan & Area Terminal" },
  Sukarame: { count: 164, dominant: "Parkir Liar & Bahu Jalan" },
  Kemiling: { count: 52, dominant: "Angkutan & Area Terminal" },
  Enggal: { count: 32, dominant: "Parkir Liar & Bahu Jalan" },
  "Tanjung Karang Timur": { count: 14, dominant: "Parkir Liar & Bahu Jalan" },
  "Tanjung Karang Barat": { count: 10, dominant: "Jukir Liar & Pungutan Parkir" },
  Langkapura: { count: 6, dominant: "Parkir Liar & Bahu Jalan" },
  "Labuhan Ratu": { count: 8, dominant: "Jukir Liar & Pungutan Parkir" },
  "Way Halim": { count: 9, dominant: "Parkir Liar & Bahu Jalan" },
  "Tanjung Senang": { count: 5, dominant: "Parkir Liar & Bahu Jalan" },
  Sukabumi: { count: 4, dominant: "Angkutan & Area Terminal" },
  Kedamaian: { count: 4, dominant: "Parkir Liar & Bahu Jalan" },
  "Bumi Waras": { count: 3, dominant: "Angkutan & Area Terminal" },
  "Teluk Betung Utara": { count: 4, dominant: "Parkir Liar & Bahu Jalan" },
  "Teluk Betung Barat": { count: 2, dominant: "Parkir Liar & Bahu Jalan" },
  "Teluk Betung Timur": { count: 2, dominant: "Angkutan & Area Terminal" },
  Panjang: { count: 3, dominant: "Angkutan & Area Terminal" },
};

const CATEGORY_BASELINE: Array<{ id: string; name: string; count: number }> = [
  { id: "cat-parkir-liar", name: "Parkir Liar & Bahu Jalan", count: 620 },
  { id: "cat-jukir", name: "Jukir Liar & Pungutan Parkir", count: 435 },
  { id: "cat-angkutan", name: "Angkutan & Area Terminal", count: 184 },
];

export function computeAggregatedStats(db: DatabaseState, categoryFilter?: string, statusFilter?: string) {
  const activeComplaints = db.complaints.filter((c) => {
    if (c.status === "Draf") return false;
    if (categoryFilter && categoryFilter !== "all" && c.category_id !== categoryFilter) return false;
    if (statusFilter && statusFilter !== "all" && c.status !== statusFilter) return false;
    return true;
  });

  const liveCounts = {
    total: activeComplaints.length,
    selesai: activeComplaints.filter((c) => c.status === "Selesai").length,
    diproses: activeComplaints.filter((c) =>
      [
        "Diverifikasi",
        "Diteruskan ke Petugas",
        "Dalam Penanganan",
        "Menunggu Validasi",
        "Verifikasi",
        "Koordinasi",
        "Disposisi",
        "Proses",
        "Tindak Lanjut",
        "Validasi",
      ].includes(c.status)
    ).length,
    menunggu: activeComplaints.filter((c) =>
      ["Baru", "Menunggu", "Perlu Dilengkapi"].includes(c.status)
    ).length,
    ditolak: activeComplaints.filter((c) => c.status === "Ditolak").length,
    baru: activeComplaints.filter((c) => ["Baru", "Menunggu"].includes(c.status)).length,
    overdue: activeComplaints.filter((c) => c.is_overdue && c.status !== "Selesai" && c.status !== "Ditolak").length,
  };

  const useBaseline = !categoryFilter || categoryFilter === "all";
  const baseTotal = useBaseline && (!statusFilter || statusFilter === "all") ? 1239 : 0;
  const baseSelesai = useBaseline && (!statusFilter || statusFilter === "all") ? 1053 : 0;
  const baseDiproses = useBaseline && (!statusFilter || statusFilter === "all") ? 134 : 0;
  const baseMenunggu = useBaseline && (!statusFilter || statusFilter === "all") ? 52 : 0;
  const baseDitolak = useBaseline && (!statusFilter || statusFilter === "all") ? 25 : 0;

  const total = baseTotal + liveCounts.total;
  const selesai = baseSelesai + liveCounts.selesai;
  const diproses = baseDiproses + liveCounts.diproses;
  const menunggu = baseMenunggu + liveCounts.menunggu;
  const ditolak = baseDitolak + liveCounts.ditolak;
  const completionRate = total > 0 ? Number(((selesai / total) * 100).toFixed(1)) : 0;

  const categoryBreakdown = CATEGORY_BASELINE.map((base) => {
    const liveCatCount = activeComplaints.filter((c) => c.category_id === base.id).length;
    const count = (useBaseline && (!statusFilter || statusFilter === "all") ? base.count : 0) + liveCatCount;
    return {
      id: base.id,
      name: base.name,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    };
  });

  const kecamatanStats = BANDAR_LAMPUNG_KECAMATAN.map((kec) => {
    const base = KECAMATAN_BASELINE[kec.name] ?? { count: 0, dominant: "Parkir Liar & Bahu Jalan" };
    const liveCount = activeComplaints.filter((c) => c.kecamatan === kec.name).length;
    const count = (useBaseline && (!statusFilter || statusFilter === "all") ? base.count : 0) + liveCount;
    return {
      ...kec,
      count,
      dominantCategory: base.dominant,
    };
  });

  const dailyTrend = [
    { day: "Sen", count: 34 },
    { day: "Sel", count: 42 },
    { day: "Rab", count: 38 },
    { day: "Kam", count: 49 },
    { day: "Jum", count: 51 },
    { day: "Sab", count: 29 },
    { day: "Min", count: 18 + activeComplaints.filter((c) => c.created_at.startsWith("2026-12-05")).length },
  ];

  const monthlyTrend = [
    { month: "Jul", count: 168 },
    { month: "Agu", count: 214 },
    { month: "Sep", count: 189 },
    { month: "Okt", count: 205 },
    { month: "Nov", count: 242 },
    { month: "Des", count: 221 + activeComplaints.length },
  ];

  const recentPublic = activeComplaints
    .slice()
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 6)
    .map(toPublicComplaint);

  const testimonials = db.complaints
    .filter((c) => c.status === "Selesai" && c.feedback?.allow_public_testimonial)
    .map((c) => ({
      ticket_number: c.ticket_number,
      category_name: c.category_name,
      kecamatan: c.kecamatan,
      rating: c.feedback!.rating,
      review: c.feedback!.review,
      created_at: c.feedback!.created_at,
    }));

  return {
    kpi: {
      total,
      selesai,
      diproses,
      menunggu,
      ditolak,
      baru: 17 + liveCounts.baru,
      overdue: 6 + liveCounts.overdue,
      completionRate,
      liveCounts,
    },
    categoryBreakdown,
    kecamatanStats,
    dailyTrend,
    monthlyTrend,
    recentPublic,
    testimonials,
  };
}

export interface HotspotLocation {
  id: string;
  corridor: string;
  kecamatan: string;
  historicalCount: number;
  activeLiveCount: number;
  pendingLiveCount: number;
  resolvedLiveCount: number;
  overdueCount: number;
  totalFrequency: number;
  dominantCategory: string;
  riskLevel: "Tinggi" | "Sedang" | "Normal";
  recommendedTeamId: string;
  recommendedTeamName: string;
  latitude: number;
  longitude: number;
  tickets: string[];
}

const HOTSPOT_BASELINES: Array<{
  corridor: string;
  kecamatan: string;
  historicalCount: number;
  dominantCategory: string;
  recommendedTeamId: string;
  lat: number;
  lng: number;
}> = [
  {
    corridor: "Ruas Jl. Radin Intan",
    kecamatan: "Tanjung Karang Pusat",
    historicalCount: 184,
    dominantCategory: "Parkir Liar & Bahu Jalan",
    recommendedTeamId: "team-patroli-tengah",
    lat: -5.4201,
    lng: 105.258,
  },
  {
    corridor: "Ruas Jl. Teuku Umar",
    kecamatan: "Kedaton",
    historicalCount: 142,
    dominantCategory: "Pungutan & Juru Parkir",
    recommendedTeamId: "team-wasdal-jukir",
    lat: -5.3822,
    lng: 105.2564,
  },
  {
    corridor: "Ruas Jl. Kartini",
    kecamatan: "Tanjung Karang Pusat",
    historicalCount: 118,
    dominantCategory: "Parkir Liar & Bahu Jalan",
    recommendedTeamId: "team-patroli-tengah",
    lat: -5.4174,
    lng: 105.2598,
  },
  {
    corridor: "Area Terminal Rajabasa",
    kecamatan: "Rajabasa",
    historicalCount: 109,
    dominantCategory: "Angkutan & Area Terminal",
    recommendedTeamId: "team-angkutan-rajabasa",
    lat: -5.3626,
    lng: 105.2421,
  },
  {
    corridor: "Simpang Jl. Yos Sudarso",
    kecamatan: "Teluk Betung Selatan",
    historicalCount: 96,
    dominantCategory: "Lampu Lalu Lintas (APILL)",
    recommendedTeamId: "team-apill-rambu",
    lat: -5.4485,
    lng: 105.2652,
  },
  {
    corridor: "Ruas Jl. Imam Bonjol",
    kecamatan: "Kemiling",
    historicalCount: 64,
    dominantCategory: "Rekayasa & Fasilitas Jalan",
    recommendedTeamId: "team-apill-rambu",
    lat: -5.3941,
    lng: 105.2112,
  },
];

export function computeAdminHotspots(db: DatabaseState): HotspotLocation[] {
  const teamsById = new Map(db.field_teams.map((t) => [t.id, t]));
  const map = new Map<string, HotspotLocation>();

  for (const base of HOTSPOT_BASELINES) {
    const key = `${base.kecamatan}::${base.corridor}`;
    const team = teamsById.get(base.recommendedTeamId);
    map.set(key, {
      id: key,
      corridor: base.corridor,
      kecamatan: base.kecamatan,
      historicalCount: base.historicalCount,
      activeLiveCount: 0,
      pendingLiveCount: 0,
      resolvedLiveCount: 0,
      overdueCount: 0,
      totalFrequency: base.historicalCount,
      dominantCategory: base.dominantCategory,
      riskLevel: base.historicalCount >= 110 ? "Tinggi" : "Sedang",
      recommendedTeamId: base.recommendedTeamId,
      recommendedTeamName: team?.name || "Tim Patroli Parkir Tengah",
      latitude: base.lat,
      longitude: base.lng,
      tickets: [],
    });
  }

  for (const c of db.complaints) {
    if (c.status === "Draf") continue;
    const key = `${c.kecamatan}::${c.road_corridor}`;
    let entry = map.get(key);
    if (!entry) {
      const defaultTeam = db.field_teams[0];
      entry = {
        id: key,
        corridor: c.road_corridor,
        kecamatan: c.kecamatan,
        historicalCount: 0,
        activeLiveCount: 0,
        pendingLiveCount: 0,
        resolvedLiveCount: 0,
        overdueCount: 0,
        totalFrequency: 0,
        dominantCategory: c.category_name,
        riskLevel: "Normal",
        recommendedTeamId: c.assignment?.field_team_id || defaultTeam?.id || "",
        recommendedTeamName: c.assignment?.field_team_name || defaultTeam?.name || "Tim Lapangan",
        latitude: c.latitude,
        longitude: c.longitude,
        tickets: [],
      };
      map.set(key, entry);
    }

    entry.activeLiveCount += 1;
    entry.totalFrequency += 1;
    entry.tickets.push(c.ticket_number);
    if (["Selesai", "Ditolak", "Duplikat"].includes(c.status)) {
      entry.resolvedLiveCount += 1;
    } else {
      entry.pendingLiveCount += 1;
    }
    if (c.is_overdue && c.status !== "Selesai" && c.status !== "Ditolak") {
      entry.overdueCount += 1;
    }
    if (entry.pendingLiveCount >= 2 || entry.totalFrequency >= 110) {
      entry.riskLevel = "Tinggi";
    } else if (entry.pendingLiveCount >= 1 || entry.totalFrequency >= 50) {
      entry.riskLevel = "Sedang";
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.pendingLiveCount !== a.pendingLiveCount) {
      return b.pendingLiveCount - a.pendingLiveCount;
    }
    return b.totalFrequency - a.totalFrequency;
  });
}

export function isStatusAllowedForAdmin(status: string): status is ComplaintStatus {
  return [
    "Baru",
    "Diverifikasi",
    "Diteruskan ke Petugas",
    "Dalam Penanganan",
    "Menunggu Validasi",
    "Menunggu",
    "Verifikasi",
    "Koordinasi",
    "Disposisi",
    "Proses",
    "Tindak Lanjut",
    "Validasi",
    "Selesai",
    "Ditolak",
    "Perlu Dilengkapi",
    "Duplikat",
  ].includes(status);
}

