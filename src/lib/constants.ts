import { ComplaintStatus } from "./types";

export const BRAND_COLORS = {
  primaryNavy: "#173B67",
  primaryBlue: "#245A91",
  skyBlue: "#EAF3FB",
  accentGold: "#F2C230",
  white: "#FFFFFF",
  lightGray: "#F4F6F8",
  textDark: "#263445",
  success: "#21865B",
  warning: "#D98B16",
  danger: "#C43D3D",
} as const;

export const WORKFLOW_STATUSES: ComplaintStatus[] = [
  "Baru",
  "Dalam Penanganan",
  "Selesai",
  "Ditolak",
];

export const ALL_COMPLAINT_STATUSES: ComplaintStatus[] = WORKFLOW_STATUSES;

export const STATUS_META: Record<
  ComplaintStatus,
  { label: string; colorClass: string; bgClass: string; borderClass: string; stepIndex: number }
> = {
  Draf: {
    label: "Draf",
    colorClass: "text-slate-700",
    bgClass: "bg-slate-100",
    borderClass: "border-slate-300",
    stepIndex: 0,
  },
  Baru: {
    label: "Baru",
    colorClass: "text-[#9A6008]",
    bgClass: "bg-amber-50",
    borderClass: "border-amber-300",
    stepIndex: 1,
  },
  Diverifikasi: {
    label: "Diverifikasi",
    colorClass: "text-[#245A91]",
    bgClass: "bg-[#EAF3FB]",
    borderClass: "border-blue-300",
    stepIndex: 2,
  },
  "Diteruskan ke Petugas": {
    label: "Diteruskan ke Petugas",
    colorClass: "text-indigo-800",
    bgClass: "bg-indigo-50",
    borderClass: "border-indigo-300",
    stepIndex: 3,
  },
  "Dalam Penanganan": {
    label: "Dalam Penanganan",
    colorClass: "text-[#173B67]",
    bgClass: "bg-sky-50",
    borderClass: "border-sky-300",
    stepIndex: 4,
  },
  "Menunggu Validasi": {
    label: "Menunggu Validasi",
    colorClass: "text-teal-800",
    bgClass: "bg-teal-50",
    borderClass: "border-teal-300",
    stepIndex: 5,
  },
  Menunggu: {
    label: "Baru",
    colorClass: "text-[#9A6008]",
    bgClass: "bg-amber-50",
    borderClass: "border-amber-300",
    stepIndex: 1,
  },
  Verifikasi: {
    label: "Diverifikasi",
    colorClass: "text-[#245A91]",
    bgClass: "bg-[#EAF3FB]",
    borderClass: "border-blue-300",
    stepIndex: 2,
  },
  Koordinasi: {
    label: "Diteruskan ke Petugas",
    colorClass: "text-[#245A91]",
    bgClass: "bg-sky-50",
    borderClass: "border-sky-300",
    stepIndex: 3,
  },
  Disposisi: {
    label: "Diteruskan ke Petugas",
    colorClass: "text-indigo-800",
    bgClass: "bg-indigo-50",
    borderClass: "border-indigo-300",
    stepIndex: 3,
  },
  Proses: {
    label: "Dalam Penanganan",
    colorClass: "text-[#173B67]",
    bgClass: "bg-blue-50",
    borderClass: "border-blue-300",
    stepIndex: 4,
  },
  "Tindak Lanjut": {
    label: "Dalam Penanganan",
    colorClass: "text-[#9A6008]",
    bgClass: "bg-amber-50",
    borderClass: "border-amber-300",
    stepIndex: 4,
  },
  Validasi: {
    label: "Menunggu Validasi",
    colorClass: "text-teal-800",
    bgClass: "bg-teal-50",
    borderClass: "border-teal-300",
    stepIndex: 5,
  },
  Selesai: {
    label: "Selesai",
    colorClass: "text-[#156242]",
    bgClass: "bg-emerald-50",
    borderClass: "border-emerald-300",
    stepIndex: 6,
  },
  "Perlu Dilengkapi": {
    label: "Perlu Dilengkapi",
    colorClass: "text-[#9A6008]",
    bgClass: "bg-orange-50",
    borderClass: "border-orange-300",
    stepIndex: 1,
  },
  Duplikat: {
    label: "Duplikat",
    colorClass: "text-slate-700",
    bgClass: "bg-slate-100",
    borderClass: "border-slate-300",
    stepIndex: 6,
  },
  Ditolak: {
    label: "Ditolak",
    colorClass: "text-[#A32B2B]",
    bgClass: "bg-red-50",
    borderClass: "border-red-300",
    stepIndex: 6,
  },
};

export function normalizeWorkflowStatus(status: ComplaintStatus): ComplaintStatus {
  switch (status) {
    case "Menunggu":
      return "Baru";
    case "Diverifikasi":
    case "Diteruskan ke Petugas":
    case "Menunggu Validasi":
    case "Verifikasi":
    case "Koordinasi":
    case "Disposisi":
    case "Proses":
    case "Tindak Lanjut":
    case "Validasi":
      return "Dalam Penanganan";
    default:
      return status;
  }
}

export function getRecommendedTeamId(categoryId: string, categoryName = ""): string {
  const lower = `${categoryId} ${categoryName}`.toLowerCase();
  if (lower.includes("jukir") || lower.includes("pungut")) {
    return "team-wasdal-jukir";
  }
  if (lower.includes("apill") || lower.includes("rambu") || lower.includes("marka")) {
    return "team-apill-rambu";
  }
  if (lower.includes("angkutan") || lower.includes("terminal") || lower.includes("rekayasa")) {
    return "team-angkutan-rajabasa";
  }
  return "team-patroli-tengah";
}

export interface KanalDetailSpec {
  slug: string;
  categoryId: string;
  badge: string;
  slaTag: string;
  title: string;
  shortTitle: string;
  summary: string;
  ctaLabel: string;
  iconName:
    | "parking"
    | "ticket"
    | "signpost"
    | "traffic"
    | "bus"
    | "cones";
  examples: string[];
  evidenceRequirements: string[];
  safetyOrPrivacyNote?: string;
  workflowTitle: string;
  workflowSteps: Array<{
    stage: string;
    title: string;
    description: string;
  }>;
}

export const KANAL_GUIDES: KanalDetailSpec[] = [
  {
    slug: "parkir-liar",
    categoryId: "cat-parkir-liar",
    badge: "Kanal Pengendalian Parkir",
    slaTag: "Target Respons Awal < 2 Jam",
    title: "Parkir Liar & Bahu Jalan",
    shortTitle: "Parkir Liar & Bahu Jalan",
    summary:
      "Penanganan kendaraan roda dua maupun roda empat yang parkir di zona larangan, trotoar pejalan kaki, akses keluar-masuk fasilitas umum, atau bahu jalan hingga menghambat arus lalu lintas di Bandar Lampung.",
    ctaLabel: "Laporkan Parkir Liar",
    iconName: "parking",
    examples: [
      "Kendaraan parkir di bawah rambu dilarang parkir / berhenti (misal ruas Jl. Radin Intan atau Jl. Kartini).",
      "Parkir berlapis di bahu jalan depan pertokoan/pasar yang menyempitkan lajur kendaraan.",
      "Kendaraan yang menutup trotoar pejalan kaki, jalur disabilitas, atau akses masuk sekolah/rumah sakit.",
    ],
    evidenceRequirements: [
      "Minimal 1 foto kondisi kendaraan dan situasi jalan/rambu di sekitarnya (maksimal 5 foto).",
      "Titik lokasi pin peta atau nama jalan dan patokan gedung terdekat (contoh: depan Bank/Pasar).",
      "Waktu kejadian agar tim patroli mengetahui jam rawan penumpukan kendaraan.",
    ],
    workflowTitle: "Alur Penanganan Parkir Liar Dishub",
    workflowSteps: [
      {
        stage: "TAHAP 1",
        title: "Kirim Laporan",
        description: "Warga masuk akun, unggah foto bukti, dan tandai lokasi.",
      },
      {
        stage: "TAHAP 2",
        title: "Verifikasi Admin",
        description: "Super Admin memeriksa kejelasan foto, kategori, dan lokasi.",
      },
      {
        stage: "TAHAP 3",
        title: "Disposisi Patroli",
        description: "Laporan diteruskan ke Regu Patroli Parkir wilayah terkait.",
      },
      {
        stage: "TAHAP 4",
        title: "Penertiban Lapangan",
        description: "Tim menertibkan lokasi, imbauan, atau penderekan sesuai aturan.",
      },
      {
        stage: "TAHAP 5",
        title: "Validasi & Selesai",
        description: "Bukti foto lapangan diunggah dan warga dapat memberi penilaian.",
      },
    ],
  },
  {
    slug: "pungutan-jukir",
    categoryId: "cat-jukir",
    badge: "Kanal Pengawasan Jukir Liar",
    slaTag: "Prioritas Penertiban Jukir",
    title: "Jukir Liar & Pungutan Parkir",
    shortTitle: "Jukir Liar & Pungutan",
    summary:
      "Laporkan juru parkir liar tidak berizin, penarikan tarif parkir melebihi ketentuan resmi Pemerintah Kota Bandar Lampung, atau ketiadaan karcis resmi Dishub.",
    ctaLabel: "Laporkan Jukir Liar",
    iconName: "ticket",
    examples: [
      "Juru parkir liar yang beroperasi tanpa rompi, kartu identitas resmi, atau di titik yang bukan lokasi parkir resmi.",
      "Penarikan tarif parkir di atas ketentuan resmi tanpa dasar karcis yang sah.",
      "Pungutan parkir memaksa di area minimarket, pertokoan, atau zona bebas parkir.",
    ],
    evidenceRequirements: [
      "Foto karcis yang diberikan (jika ada) atau kondisi titik lokasi tempat pungutan jukir liar terjadi.",
      "Sebutkan nominal yang diminta, jenis kendaraan, dan waktu kejadian pada uraian laporan.",
      "Tersedia opsi Laporan Privat agar identitas pelapor terlindungi dari tampilan publik.",
    ],
    safetyOrPrivacyNote:
      "Identitas pelapor dapat disembunyikan dari publik melalui opsi Laporan Privat.",
    workflowTitle: "Alur Penanganan Jukir Liar & Pungutan",
    workflowSteps: [
      {
        stage: "TAHAP 1",
        title: "Laporan Masuk",
        description: "Warga mengisi detail tarif, lokasi, dan foto bukti (opsi privat tersedia).",
      },
      {
        stage: "TAHAP 2",
        title: "Cek Titik Parkir",
        description: "Admin memverifikasi apakah lokasi merupakan titik parkir resmi Dishub.",
      },
      {
        stage: "TAHAP 3",
        title: "Disposisi Wasdal",
        description: "Tim Pengawasan & Pengendalian ditugaskan ke lokasi.",
      },
      {
        stage: "TAHAP 4",
        title: "Pembinaan / Tindak",
        description: "Peringatan jukir terdaftar atau penertiban jukir liar tidak berizin.",
      },
      {
        stage: "TAHAP 5",
        title: "Validasi & Selesai",
        description: "Hasil pemeriksaan dicatat dan bukti tindak lanjut dipublikasikan.",
      },
    ],
  },
  {
    slug: "angkutan-terminal",
    categoryId: "cat-angkutan",
    badge: "Kanal Angkutan & Terminal",
    slaTag: "Penertiban Trayek & Halte",
    title: "Angkutan & Area Terminal",
    shortTitle: "Angkutan & Terminal",
    summary:
      "Laporan angkutan umum yang mengetem sembarangan di luar halte/zona resmi, menghambat pintu masuk simpang, atau kendala ketertiban lalu lintas di sekitar terminal kota.",
    ctaLabel: "Laporkan Angkutan / Terminal",
    iconName: "bus",
    examples: [
      "Angkutan kota/bus yang berhenti mengetem di tikungan atau mulut simpang (misal area Rajabasa atau Tanjung Karang).",
      "Penurunan atau penaikan penumpang di tengah badan jalan atau area terlarang berhenti.",
      "Gangguan ketertiban lalu lintas dan parkir kendaraan di sekitar akses terminal kota.",
    ],
    evidenceRequirements: [
      "Foto kendaraan angkutan atau kondisi antrean di sekitar halte/terminal.",
      "Lokasi jalan/terminal, waktu kejadian, dan trayek/arah kendaraan jika terlihat.",
    ],
    workflowTitle: "Alur Penanganan Angkutan & Terminal",
    workflowSteps: [
      {
        stage: "TAHAP 1",
        title: "Kirim Laporan",
        description: "Warga melampirkan foto dan titik lokasi kejadian.",
      },
      {
        stage: "TAHAP 2",
        title: "Verifikasi Admin",
        description: "Admin memeriksa kejelasan bukti foto, trayek, dan lokasi kejadian.",
      },
      {
        stage: "TAHAP 3",
        title: "Disposisi Petugas",
        description: "Laporan diteruskan ke petugas terminal atau tim patroli angkutan.",
      },
      {
        stage: "TAHAP 4",
        title: "Penertiban Titik Henti",
        description: "Tim menertibkan titik mengetem dan mengarahkan angkutan ke zona resmi.",
      },
      {
        stage: "TAHAP 5",
        title: "Validasi & Selesai",
        description: "Bukti penertiban diunggah dan status laporan diperbarui hingga selesai.",
      },
    ],
  },
];

export interface BandarLampungKecamatanCoord {
  name: string;
  shortName: string;
  kelurahanCount: number;
  lat: number;
  lng: number;
  svgX: number;
  svgY: number;
  corridors: string;
}

export const BANDAR_LAMPUNG_KECAMATAN: BandarLampungKecamatanCoord[] = [
  { name: "Tanjung Karang Pusat", shortName: "Tj. Karang Pusat", kelurahanCount: 7, lat: -5.4201, lng: 105.2580, svgX: 235, svgY: 165, corridors: "Jl. Radin Intan, Kartini, Bundaran Adipura" },
  { name: "Kedaton", shortName: "Kedaton", kelurahanCount: 7, lat: -5.3822, lng: 105.2564, svgX: 235, svgY: 95, corridors: "Jl. Teuku Umar, ZA Pagar Alam" },
  { name: "Teluk Betung Selatan", shortName: "Teluk Betung Selatan", kelurahanCount: 6, lat: -5.4485, lng: 105.2652, svgX: 260, svgY: 255, corridors: "Jl. Yos Sudarso, Diponegoro" },
  { name: "Rajabasa", shortName: "Rajabasa", kelurahanCount: 7, lat: -5.3626, lng: 105.2421, svgX: 195, svgY: 55, corridors: "Area Terminal Rajabasa & Kampus" },
  { name: "Sukarame", shortName: "Sukarame", kelurahanCount: 6, lat: -5.3887, lng: 105.2918, svgX: 330, svgY: 105, corridors: "Jl. Ryacudu, Endro Suratmin" },
  { name: "Kemiling", shortName: "Kemiling", kelurahanCount: 9, lat: -5.3941, lng: 105.2112, svgX: 115, svgY: 115, corridors: "Jl. Imam Bonjol, Pramuka" },
  { name: "Enggal", shortName: "Enggal", kelurahanCount: 6, lat: -5.4248, lng: 105.2689, svgX: 270, svgY: 185, corridors: "Jl. Jend. Sudirman, Pahoman" },
  { name: "Tanjung Karang Timur", shortName: "Tj. Karang Timur", kelurahanCount: 5, lat: -5.4092, lng: 105.2768, svgX: 295, svgY: 150, corridors: "Jl. Hayam Wuruk, P. Antasari" },
  { name: "Tanjung Karang Barat", shortName: "Tj. Karang Barat", kelurahanCount: 7, lat: -5.4143, lng: 105.2351, svgX: 165, svgY: 155, corridors: "Jl. Cut Nyak Dien, Imam Bonjol" },
  { name: "Langkapura", shortName: "Langkapura", kelurahanCount: 5, lat: -5.3974, lng: 105.2298, svgX: 155, svgY: 120, corridors: "Jl. Purnawirawan, Jl. Swadaya" },
  { name: "Labuhan Ratu", shortName: "Labuhan Ratu", kelurahanCount: 6, lat: -5.3748, lng: 105.2528, svgX: 220, svgY: 75, corridors: "Jl. Sultan Agung, ZA Pagar Alam" },
  { name: "Way Halim", shortName: "Way Halim", kelurahanCount: 6, lat: -5.3928, lng: 105.2749, svgX: 290, svgY: 115, corridors: "Jl. Kimaja, Arif Rahman Hakim" },
  { name: "Tanjung Senang", shortName: "Tanjung Senang", kelurahanCount: 5, lat: -5.3672, lng: 105.2794, svgX: 310, svgY: 65, corridors: "Jl. Ratu Dibalau, Untung Suropati" },
  { name: "Sukabumi", shortName: "Sukabumi", kelurahanCount: 7, lat: -5.4167, lng: 105.3119, svgX: 375, svgY: 165, corridors: "Jl. Pulau Tegal, Soekarno Hatta" },
  { name: "Kedamaian", shortName: "Kedamaian", kelurahanCount: 7, lat: -5.4176, lng: 105.2844, svgX: 320, svgY: 175, corridors: "Jl. P. Antasari, Ridwan Rais" },
  { name: "Bumi Waras", shortName: "Bumi Waras", kelurahanCount: 5, lat: -5.4441, lng: 105.2812, svgX: 315, svgY: 235, corridors: "Jl. Ikan Hiu, Gatot Subroto" },
  { name: "Teluk Betung Utara", shortName: "Teluk Betung Utara", kelurahanCount: 6, lat: -5.4352, lng: 105.2571, svgX: 235, svgY: 215, corridors: "Jl. Wolter Monginsidi, Cut Mutia" },
  { name: "Teluk Betung Barat", shortName: "Teluk Betung Barat", kelurahanCount: 5, lat: -5.4492, lng: 105.2361, svgX: 165, svgY: 245, corridors: "Jl. RE Martadinata, Bakung" },
  { name: "Teluk Betung Timur", shortName: "Teluk Betung Timur", kelurahanCount: 6, lat: -5.4684, lng: 105.2412, svgX: 185, svgY: 295, corridors: "Jl. Soekarno Hatta, Lempasing" },
  { name: "Panjang", shortName: "Panjang", kelurahanCount: 8, lat: -5.4671, lng: 105.3189, svgX: 390, svgY: 280, corridors: "Jl. Yos Sudarso, Area Pelabuhan" },
];

export const BANDAR_LAMPUNG_LANDMARKS = [
  { label: "Jl. Radin Intan / Bundaran Adipura", kecamatan: "Tanjung Karang Pusat", lat: -5.4201, lng: 105.2580 },
  { label: "Pasar Tengah & Jl. Kartini", kecamatan: "Tanjung Karang Pusat", lat: -5.4174, lng: 105.2598 },
  { label: "Pasar Bambu Kuning", kecamatan: "Tanjung Karang Pusat", lat: -5.4158, lng: 105.2565 },
  { label: "Mall Boemi Kedaton / Jl. Teuku Umar", kecamatan: "Kedaton", lat: -5.3822, lng: 105.2564 },
  { label: "Terminal Induk Rajabasa", kecamatan: "Rajabasa", lat: -5.3626, lng: 105.2421 },
  { label: "Kantor Dishub Kota Bandar Lampung", kecamatan: "Kedaton", lat: -5.3802, lng: 105.2535 },
  { label: "Simpang Jl. Ryacudu / Korpri", kecamatan: "Sukarame", lat: -5.3887, lng: 105.2918 },
  { label: "Simpang Jl. Yos Sudarso / Teluk Betung", kecamatan: "Teluk Betung Selatan", lat: -5.4485, lng: 105.2652 },
  { label: "Simpang Kemiling / Jl. Imam Bonjol", kecamatan: "Kemiling", lat: -5.3941, lng: 105.2112 },
  { label: "Area Pelabuhan Panjang", kecamatan: "Panjang", lat: -5.4671, lng: 105.3189 },
];

