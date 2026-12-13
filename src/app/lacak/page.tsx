"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileImage,
  MapPin,
  Printer,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { StatusBadge } from "@/components/StatusBadge";
import { PublicComplaintSummary } from "@/lib/types";

function LacakContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("ticket") || "LPB-2026-00412";
  const [ticketQuery, setTicketQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<PublicComplaintSummary | null>(null);
  const [mode, setMode] = useState<"public" | "owner" | "admin">("public");

  const searchTicket = async (ticket: string) => {
    const clean = ticket.trim().toUpperCase();
    if (!clean) {
      setError("Masukkan nomor laporan pengaduan terlebih dahulu.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/complaints/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setSummary(null);
        setError(data.error || "Laporan tidak ditemukan.");
      } else {
        setSummary(data.publicSummary);
        setMode(data.mode);
      }
    } catch {
      setError("Terjadi kesalahan saat mencari laporan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchTicket(initialQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchTicket(ticketQuery);
  };

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-semibold text-[#245A91] uppercase tracking-wider mb-1">
            Lacak Laporan Pengaduan
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
            Lacak Status & Timeline Laporan
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pantau perjalanan laporan pengaduan Anda secara transparan tanpa harus masuk akun.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/profil"
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#173B67] hover:bg-slate-50"
          >
            Riwayat Laporan Saya
          </Link>
          <Link
            href="/buat-pengaduan"
            className="px-4 py-2 rounded-xl bg-[#173B67] text-white text-sm font-semibold hover:bg-[#245A91]"
          >
            Buat Pengaduan
          </Link>
        </div>
      </div>

      {/* Search Box */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 mb-6">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={ticketQuery}
              onChange={(e) => setTicketQuery(e.target.value)}
              placeholder="Masukkan nomor laporan (contoh: LPB-2026-00412)"
              aria-label="Nomor laporan"
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 font-semibold text-[#173B67] focus:border-[#245A91] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-7 py-3 rounded-xl bg-[#F2C230] hover:bg-[#e4b321] text-[#173B67] font-bold text-sm cursor-pointer disabled:opacity-60"
          >
            {loading ? "Mencari..." : "Lacak Laporan"}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span>Contoh cepat:</span>
            {["LPB-2026-00412", "LPB-2026-00415", "LPB-2026-00410", "LPB-2026-00389", "LPB-2026-00401"].map(
              (code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setTicketQuery(code);
                    searchTicket(code);
                  }}
                  className="font-semibold text-[#245A91] hover:underline cursor-pointer"
                >
                  {code}
                </button>
              )
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 text-[#21865B] font-medium">
            <ShieldCheck className="w-4 h-4" />
            Pelacakan publik tidak menampilkan nama, nomor HP, atau alamat rumah pelapor.
          </span>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-sm text-[#C43D3D]">
          {error}
        </div>
      )}

      {summary && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left summary */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 font-medium">Nomor Laporan</div>
                  <div className="text-xl font-extrabold text-[#173B67]">
                    {summary.ticket_number}
                  </div>
                </div>
                <StatusBadge status={summary.status} size="md" />
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100 text-sm">
                <div>
                  <div className="text-xs text-slate-500">Kategori Pengaduan</div>
                  <div className="font-semibold text-[#263445]">{summary.category_name}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Tanggal Laporan Masuk</div>
                  <div className="font-semibold text-[#263445] flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#245A91]" />
                    {new Date(summary.created_at).toLocaleString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    WIB
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Wilayah Umum</div>
                  <div className="font-semibold text-[#263445] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#245A91]" />
                    Kec. {summary.kecamatan} ({summary.road_corridor})
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Ringkasan Laporan</div>
                  <p className="text-slate-700 leading-relaxed mt-0.5">{summary.summary}</p>
                </div>
              </div>

              <div className="rounded-xl bg-[#EAF3FB] border border-blue-200 p-4">
                <div className="text-xs font-bold text-[#173B67] mb-1">
                  Catatan Tindak Lanjut Publik
                </div>
                <p className="text-sm text-[#263445] leading-relaxed">
                  {summary.latest_public_note}
                </p>
              </div>

              {summary.status === "Selesai" && (
                <Link
                  href={`/surat-bukti/${encodeURIComponent(summary.ticket_number)}`}
                  target="_blank"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#21865B] hover:bg-emerald-700 text-white text-sm font-bold"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Surat Bukti Penyelesaian (PDF)</span>
                </Link>
              )}

              {mode === "owner" && (
                <Link
                  href="/profil"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#173B67] text-white text-sm font-semibold hover:bg-[#245A91]"
                >
                  <span>Kelola & Lihat Detail Lengkap Milik Saya</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>

            {summary.followup_media.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#173B67]">
                  <FileImage className="w-4 h-4 text-[#21865B]" />
                  <span>Bukti Tindak Lanjut Terverifikasi</span>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {summary.followup_media.map((m) => (
                    <div key={m.id} className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                      <img
                        src={m.data_url}
                        alt={m.file_name}
                        className="w-full h-44 object-cover"
                      />
                      <div className="px-3 py-2 text-xs text-slate-600 flex items-center justify-between">
                        <span className="truncate font-medium">{m.file_name}</span>
                        <span className="text-[#21865B] font-semibold">Disetujui Admin</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {summary.feedback && (
              <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#21865B]">Ulasan Pelapor</span>
                  <div className="flex items-center gap-0.5 text-[#F2C230]">
                    {Array.from({ length: summary.feedback.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[#263445]">“{summary.feedback.review}”</p>
              </div>
            )}
          </div>

          {/* Right timeline */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-[#173B67] mb-5">
              Timeline Perjalanan Laporan
            </h2>

            <ol className="relative border-l-2 border-blue-200 ml-3 space-y-6">
              {summary.timeline
                .slice()
                .reverse()
                .map((item, idx) => (
                  <li key={item.id} className="ml-6">
                    <span
                      className={`absolute -left-[11px] flex items-center justify-center w-5 h-5 rounded-full ring-4 ring-white ${
                        idx === 0 ? "bg-[#173B67] text-[#F2C230]" : "bg-[#245A91] text-white"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </span>
                    <div className="rounded-xl border border-slate-200 bg-[#F4F6F8]/60 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <StatusBadge status={item.status} />
                        <span className="text-xs text-slate-500">
                          {new Date(item.created_at).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          WIB
                        </span>
                      </div>
                      <p className="text-sm text-[#263445] leading-relaxed">{item.note_public}</p>
                      <div className="mt-1.5 text-[11px] text-slate-500">
                        Oleh: {item.actor_role}
                      </div>
                    </div>
                  </li>
                ))}
            </ol>
          </div>
        </div>
      )}
    </main>
  );
}

export default function LacakPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <Suspense
        fallback={
          <main className="flex-1 max-w-6xl mx-auto px-4 py-12 text-sm text-slate-500">
            Memuat panel pelacakan...
          </main>
        }
      >
        <LacakContent />
      </Suspense>
      <PublicFooter />
    </div>
  );
}

