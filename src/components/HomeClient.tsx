"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Bus,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Construction,
  FileCheck2,
  Globe,
  HelpCircle,
  Mail,
  MapPin,
  ParkingSquare,
  Search,
  ShieldCheck,
  Signpost,
  Star,
  Ticket,
  TrafficCone,
} from "lucide-react";
import { KANAL_GUIDES } from "@/lib/constants";
import { PublicComplaintSummary, PublicContent } from "@/lib/types";
import { BandarLampungMap, KecamatanStatItem } from "./BandarLampungMap";
import { ServiceIllustration } from "./BrandLogos";
import { StatusBadge } from "./StatusBadge";

interface HomeStatsPayload {
  kpi: {
    total: number;
    selesai: number;
    diproses: number;
    menunggu: number;
    completionRate: number;
  };
  categoryBreakdown: Array<{ id: string; name: string; count: number; percentage: number }>;
  kecamatanStats: KecamatanStatItem[];
  testimonials: Array<{
    ticket_number: string;
    category_name: string;
    kecamatan: string;
    rating: number;
    review: string;
    created_at: string;
  }>;
  faqs: PublicContent[];
}

function getKanalIcon(iconName: string) {
  switch (iconName) {
    case "parking":
      return ParkingSquare;
    case "ticket":
      return Ticket;
    case "signpost":
      return Signpost;
    case "traffic":
      return TrafficCone;
    case "bus":
      return Bus;
    default:
      return Construction;
  }
}

export function HomeClient({
  initialStats,
  initialTicket,
  isLoggedIn,
  profileCompleted,
}: {
  initialStats: HomeStatsPayload;
  initialTicket: PublicComplaintSummary | null;
  isLoggedIn: boolean;
  profileCompleted: boolean;
}) {
  const router = useRouter();
  const [ticketInput, setTicketInput] = useState(initialTicket?.ticket_number ?? "LPB-2026-00412");
  const [tracked, setTracked] = useState<PublicComplaintSummary | null>(initialTicket);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(initialStats.faqs[0]?.id ?? null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleBuatPengaduan = () => {
    if (!isLoggedIn) {
      setShowAuthModal(true);
      return;
    }
    if (!profileCompleted) {
      router.push("/daftar");
      return;
    }
    router.push("/buat-pengaduan");
  };

  const handleTrackSubmit = async (e?: React.FormEvent, overrideTicket?: string) => {
    if (e) e.preventDefault();
    const target = (overrideTicket ?? ticketInput).trim().toUpperCase();
    if (!target) {
      setTrackError("Masukkan nomor laporan pengaduan terlebih dahulu.");
      return;
    }
    setTicketInput(target);
    setTrackingLoading(true);
    setTrackError(null);
    try {
      const res = await fetch(`/api/complaints/${encodeURIComponent(target)}`);
      const data = await res.json();
      if (!res.ok) {
        setTracked(null);
        setTrackError(data.error || "Laporan tidak ditemukan.");
      } else {
        setTracked(data.publicSummary);
      }
    } catch {
      setTrackError("Gagal menghubungi server pelacakan.");
    } finally {
      setTrackingLoading(false);
    }
  };

  const topSixKecamatan = initialStats.kecamatanStats.slice(0, 6);

  const stageItems = tracked
    ? [
        {
          label: "Laporan Diterima",
          sub: tracked.timeline[0]
            ? new Date(tracked.timeline[0].created_at).toLocaleString("id-ID", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "Tercatat",
          done: true,
        },
        {
          label: "Ditangani Petugas",
          sub:
            tracked.timeline.find((t) =>
              ["Dalam Penanganan", "Diteruskan ke Petugas", "Koordinasi", "Disposisi", "Proses", "Tindak Lanjut"].includes(t.status)
            )?.note_public.slice(0, 45) ||
            (["Baru", "Menunggu", "Perlu Dilengkapi"].includes(tracked.status)
              ? "Menunggu penugasan tim"
              : "Sedang ditangani petugas"),
          done: !["Baru", "Menunggu", "Perlu Dilengkapi"].includes(tracked.status),
        },
        {
          label: tracked.status === "Ditolak" ? "Status Ditolak" : "Selesai",
          sub:
            tracked.status === "Selesai"
              ? "Selesai beserta foto bukti"
              : tracked.status === "Ditolak"
                ? "Tidak dapat diproses"
                : "Menunggu foto penanganan",
          done: ["Selesai", "Ditolak"].includes(tracked.status),
        },
      ]
    : [];

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="bg-gradient-to-b from-white to-[#EAF3FB]/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF3FB] border border-blue-200 text-[#173B67] text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-[#21865B]" />
                <span>Portal Resmi Dinas Perhubungan Kota Bandar Lampung</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#173B67] leading-tight tracking-tight">
                Layanan Pengaduan Parkir dan Perhubungan Bandar Lampung
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Sampaikan pengaduan parkir liar, juru parkir liar, serta ketertiban angkutan dan
                area terminal di sekitar Anda dengan mudah, cepat, dan transparan. Pantau proses
                penanganan laporan melalui <strong>LAPORPARKIR BL</strong>.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleBuatPengaduan}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white font-bold text-sm sm:text-base shadow-sm transition-colors cursor-pointer"
                >
                  <span>Buat Pengaduan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#lacak-panel"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#EAF3FB] text-[#173B67] border border-[#245A91] font-bold text-sm sm:text-base transition-colors"
                >
                  <Search className="w-4 h-4" />
                  <span>Lacak Laporan</span>
                </a>
              </div>

              <div className="rounded-xl bg-amber-50/90 border border-amber-200 px-4 py-3 flex items-start gap-3 max-w-2xl">
                <AlertTriangle className="w-5 h-5 text-[#D98B16] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                  <strong>Layanan ini bukan kanal darurat.</strong> Untuk kondisi darurat kecelakaan
                  atau gangguan lalu lintas mendesak, segera hubungi layanan darurat resmi{" "}
                  <strong>112</strong>.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ServiceIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* 2. PANEL LACAK LAPORAN */}
      <section id="lacak-panel" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-5 sm:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5">
              <h2 className="text-lg sm:text-xl font-bold text-[#173B67]">
                Sudah Melapor? Lacak Laporan Anda
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Masukkan nomor laporan untuk melihat status terkini dan riwayat tindak lanjut oleh
                Dishub tanpa harus masuk akun.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              <form onSubmit={(e) => handleTrackSubmit(e)} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={ticketInput}
                    onChange={(e) => setTicketInput(e.target.value)}
                    placeholder="Contoh: LPB-2026-00412"
                    aria-label="Nomor laporan"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-[#173B67] placeholder:text-slate-400 focus:border-[#245A91] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={trackingLoading}
                  className="px-6 py-3 rounded-xl bg-[#F2C230] hover:bg-[#e4b321] text-[#173B67] font-bold text-sm transition-colors cursor-pointer disabled:opacity-60"
                >
                  {trackingLoading ? "Melacak..." : "Lacak"}
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span>Contoh no. laporan:</span>
                  {["LPB-2026-00412", "LPB-2026-00389", "LPB-2026-00410"].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => handleTrackSubmit(undefined, sample)}
                      className="font-semibold text-[#245A91] hover:underline cursor-pointer"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
                {tracked && (
                  <Link
                    href={`/lacak?ticket=${encodeURIComponent(tracked.ticket_number)}`}
                    className="font-semibold text-[#173B67] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Buka Riwayat & Detail Lengkap</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>

          {trackError && (
            <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#C43D3D]">
              {trackError}
            </div>
          )}

          {tracked && (
            <div className="mt-5 rounded-xl bg-[#F4F6F8] border border-slate-200 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-base font-extrabold text-[#173B67]">
                    {tracked.ticket_number}
                  </span>
                  <StatusBadge status={tracked.status} size="md" />
                </div>
                <div className="text-xs text-slate-600">
                  Kategori: <strong>{tracked.category_name}</strong> • Kec. {tracked.kecamatan} •
                  Diperbarui{" "}
                  {new Date(tracked.updated_at).toLocaleString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  WIB
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4">
                {stageItems.map((st, i) => (
                  <div
                    key={st.label}
                    className={`rounded-xl p-3 border ${
                      st.done
                        ? "bg-white border-blue-200"
                        : "bg-white/60 border-slate-200 opacity-75"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                          st.done ? "bg-[#21865B] text-white" : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className="text-xs font-bold text-[#173B67]">{st.label}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">{st.sub}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. CAKUPAN LAYANAN PENGADUAN DISHUB */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
              Cakupan Layanan Pengaduan Dishub
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              LAPORPARKIR BL menjadi pintu satu arah bagi warga Kota Bandar Lampung untuk melaporkan
              kendala parkir liar, jukir liar, serta angkutan dan area terminal dalam kewenangan
              Dinas Perhubungan.
            </p>
          </div>
          <Link
            href="/kanal"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#245A91] hover:text-[#173B67] shrink-0"
          >
            <span>Buka Semua Kanal & Alur</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {KANAL_GUIDES.map((guide) => {
            const Icon = getKanalIcon(guide.iconName);
            return (
              <div
                key={guide.slug}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-[#EAF3FB] text-[#245A91] flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      {guide.slaTag}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#173B67]">{guide.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{guide.summary}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <Link
                    href={`/kanal/${guide.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#245A91] hover:text-[#173B67]"
                  >
                    <span>Lihat Panduan & Alur</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. DATA & STATISTIK + PETA PERSEBARAN */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
                Data & Statistik Pengaduan
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Transparansi penanganan laporan warga Bandar Lampung (angka simulasi contoh &
                pembaruan langsung sistem).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EAF3FB] text-[#173B67] text-xs font-semibold">
                <CalendarDays className="w-4 h-4 text-[#245A91]" />
                Periode Simulasi: Jan – Des 2026
              </span>
              <Link
                href="/statistik"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#173B67] hover:bg-[#245A91] text-white text-xs font-bold transition-colors"
              >
                <span>Lihat Statistik & Peta Lengkap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="rounded-2xl bg-[#F4F6F8] border border-slate-200 p-5">
              <div className="text-xs font-semibold text-slate-500">Total Laporan</div>
              <div className="mt-2 text-3xl font-extrabold text-[#173B67]">
                {initialStats.kpi.total.toLocaleString("id-ID")}
              </div>
              <div className="mt-1 text-xs text-slate-600">Seluruh kategori pengaduan</div>
            </div>
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-5">
              <div className="text-xs font-semibold text-[#21865B]">Laporan Selesai</div>
              <div className="mt-2 text-3xl font-extrabold text-[#21865B]">
                {initialStats.kpi.selesai.toLocaleString("id-ID")}
              </div>
              <div className="mt-1 text-xs text-emerald-800">
                Tingkat penyelesaian {initialStats.kpi.completionRate}%
              </div>
            </div>
            <div className="rounded-2xl bg-[#EAF3FB]/70 border border-blue-200 p-5">
              <div className="text-xs font-semibold text-[#245A91]">Sedang Diproses</div>
              <div className="mt-2 text-3xl font-extrabold text-[#245A91]">
                {initialStats.kpi.diproses.toLocaleString("id-ID")}
              </div>
              <div className="mt-1 text-xs text-slate-600">Dalam koordinasi & tindak lanjut</div>
            </div>
            <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5">
              <div className="text-xs font-semibold text-[#D98B16]">Menunggu Verifikasi</div>
              <div className="mt-2 text-3xl font-extrabold text-[#D98B16]">
                {initialStats.kpi.menunggu.toLocaleString("id-ID")}
              </div>
              <div className="mt-1 text-xs text-amber-900">Antrean pemeriksaan awal admin</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <h3 className="text-base font-bold text-[#173B67]">Ringkasan Kategori Terbanyak</h3>
              <p className="text-xs text-slate-500 mt-1 mb-5">
                Distribusi laporan berdasarkan jenis permasalahan (data contoh & sistem aktif).
              </p>

              <div className="space-y-4">
                {initialStats.categoryBreakdown.map((cat) => (
                  <div key={cat.id}>
                    <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                      <span className="font-semibold text-[#263445]">{cat.name}</span>
                      <span className="font-bold text-[#173B67]">
                        {cat.count} ({cat.percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#245A91]"
                        style={{ width: `${Math.max(5, cat.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#245A91]" />
                  Rata-rata verifikasi awal
                </span>
                <span className="font-bold text-[#21865B]">&lt; 2 jam kerja</span>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="text-base font-bold text-[#173B67]">
                  Peta Persebaran Laporan Bandar Lampung
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Agregasi per kecamatan. Titik presisi dan identitas pelapor disamarkan.
                </p>
              </div>

              <BandarLampungMap mode="public" kecamatanStats={initialStats.kecamatanStats} />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {topSixKecamatan.map((kec) => (
                  <div
                    key={kec.name}
                    className="rounded-xl bg-[#F4F6F8] border border-slate-200 px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#173B67] truncate">
                        {kec.shortName}
                      </span>
                      <span className="text-xs font-extrabold text-[#245A91]">{kec.count}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                      {kec.corridors}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CARA MELAPOR DALAM 6 LANGKAH MUDAH */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
            Cara Melapor dalam 6 Langkah Mudah
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Ikuti alur singkat berikut agar laporan Anda cepat diverifikasi dan ditindaklanjuti oleh
            tim Dishub Bandar Lampung.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              step: "1",
              title: "Masuk ke Akun",
              desc: "Daftar atau masuk menggunakan akun terverifikasi Anda dan lengkapi profil bila diperlukan.",
            },
            {
              step: "2",
              title: "Pilih Kategori",
              desc: "Tentukan kategori kejadian seperti parkir liar, jukir liar, atau angkutan dan area terminal.",
            },
            {
              step: "3",
              title: "Unggah Foto",
              desc: "Lampirkan minimal 1 foto kondisi lapangan yang jelas agar tim dapat menilai situasi.",
            },
            {
              step: "4",
              title: "Isi Deskripsi & Lokasi",
              desc: "Jelaskan kronologi singkat, waktu kejadian, serta tandai titik lokasi pada peta Bandar Lampung.",
            },
            {
              step: "5",
              title: "Periksa Laporan",
              desc: "Tinjau kembali pratinjau laporan dan pastikan informasi yang disampaikan benar.",
            },
            {
              step: "6",
              title: "Kirim & Simpan No. Laporan",
              desc: "Simpan nomor laporan unik Anda untuk melacak setiap tahapan penanganan secara transparan.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-[#173B67] text-[#F2C230] font-extrabold text-lg flex items-center justify-center shrink-0">
                {item.step}
              </div>
              <div>
                <h3 className="font-bold text-[#173B67] text-base">{item.title}</h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. KANAL INFORMASI & PENGADUAN RESMI */}
      <section className="bg-[#EAF3FB]/60 border-y border-blue-100 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
              Kanal Informasi & Pengaduan Resmi
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600">
              Gunakan kanal resmi Dinas Perhubungan Kota Bandar Lampung di bawah ini agar laporan
              Anda tercatat dalam sistem.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#EAF3FB] text-[#245A91] flex items-center justify-center">
                    <Globe className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-[#21865B]">
                    Aktif 24 Jam (Kanal Utama)
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#173B67]">Portal Web LAPORPARKIR BL</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Pengaduan langsung disertai foto, titik lokasi peta, dan nomor laporan pelacakan
                  otomatis.
                </p>
              </div>
              <Link
                href="/kanal-resmi/portal-web"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#245A91] hover:text-[#173B67]"
              >
                <span>Buka Kanal Portal Web</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#EAF3FB] text-[#245A91] flex items-center justify-center">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    Senin – Jumat, 08:00 – 15:30 WIB
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#173B67]">Loket Pelayanan Dishub</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Pengaduan tatap muka langsung di Kantor Dinas Perhubungan Kota Bandar Lampung.
                </p>
              </div>
              <Link
                href="/kanal-resmi/loket"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#245A91] hover:text-[#173B67]"
              >
                <span>Lihat Loket & Alur</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#EAF3FB] text-[#245A91] flex items-center justify-center">
                    <Mail className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    Hari Kerja
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#173B67]">Pusat Bantuan & Email Resmi</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Informasi layanan dan bantuan kendala akun melalui kanal surat elektronik resmi
                  instansi.
                </p>
              </div>
              <Link
                href="/kanal-resmi/pusat-bantuan"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#245A91] hover:text-[#173B67]"
              >
                <span>Buka Pusat Bantuan</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CERITA HASIL TINDAK LANJUT / TESTIMONI */}
      {initialStats.testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
                Cerita Hasil Tindak Lanjut
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Umpan balik warga yang telah mendapat persetujuan publikasi (identitas pelapor tetap
                dirahasiakan).
              </p>
            </div>
            <Link
              href="/lacak"
              className="text-sm font-bold text-[#245A91] hover:underline inline-flex items-center gap-1"
            >
              <span>Lacak Laporan</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {initialStats.testimonials.slice(0, 3).map((t) => (
              <div
                key={t.ticket_number}
                className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-[#21865B]">
                      <FileCheck2 className="w-3.5 h-3.5 inline mr-1" />
                      {t.ticket_number}
                    </span>
                    <div className="flex items-center gap-0.5 text-[#F2C230]" aria-label={`Rating ${t.rating} dari 5`}>
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#263445] leading-relaxed">“{t.review}”</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>{t.category_name}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Kec. {t.kecamatan}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. FAQ RINGKAS */}
      <section className="bg-white border-t border-slate-200 py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Informasi singkat mengenai tata cara pelaporan, privasi data, dan pelacakan laporan.
            </p>
          </div>

          <div className="space-y-3">
            {initialStats.faqs.slice(0, 4).map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl border border-slate-200 bg-[#F4F6F8]/60 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-bold text-[#173B67] hover:bg-[#EAF3FB]/60 transition-colors cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="flex items-center gap-2.5 text-sm sm:text-base">
                      <HelpCircle className="w-4 h-4 text-[#245A91] shrink-0" />
                      {faq.title}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-200/60 bg-white">
                      {faq.body}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#245A91] hover:text-[#173B67]"
            >
              <span>Lihat Semua Pertanyaan FAQ</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {showAuthModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="w-11 h-11 rounded-xl bg-[#EAF3FB] text-[#173B67] flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#173B67]">
              Silakan masuk atau daftar untuk membuat laporan.
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Pelaporan memerlukan verifikasi akun masyarakat dan pelengkapan data diri singkat
              untuk menjaga validitas laporan.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <Link
                href="/login?next=/buat-pengaduan"
                className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white text-sm font-semibold"
              >
                Masuk Akun
              </Link>
              <Link
                href="/daftar"
                className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#EAF3FB] hover:bg-blue-100 text-[#173B67] border border-blue-200 text-sm font-semibold"
              >
                Daftar Baru
              </Link>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

