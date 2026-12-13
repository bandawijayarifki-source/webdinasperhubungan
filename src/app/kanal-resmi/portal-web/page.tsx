import React from "react";
import Link from "next/link";
import { ArrowRight, Globe, Search } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function PortalWebKanalPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="text-xs text-slate-500 flex items-center gap-2">
          <Link href="/" className="hover:text-[#173B67]">Beranda</Link>
          <span>/</span>
          <span className="font-semibold text-[#173B67]">Kanal Resmi: Portal Web LAPORPARKIR BL</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-[#21865B] mb-2">
                <Globe className="w-3.5 h-3.5" /> Aktif 24 Jam (Kanal Utama)
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
                Portal Web LAPORPARKIR BL
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
                Kanal utama pengaduan digital Dinas Perhubungan Kota Bandar Lampung yang dapat
                diakses 24 jam melalui ponsel maupun komputer dengan nomor laporan otomatis dan
                pelacakan transparan.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href="/buat-pengaduan"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white text-sm font-bold"
              >
                <span>Buat Pengaduan Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/lacak"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#245A91] text-[#245A91] text-sm font-bold hover:bg-[#EAF3FB]"
              >
                <Search className="w-4 h-4" />
                <span>Lacak Laporan</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-5">
              <div className="text-xs font-extrabold text-[#245A91] mb-1">1. Daftar &amp; Masuk Akun</div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Daftar akun dengan email aktif, nomor HP, dan password untuk mencegah laporan palsu,
                lalu lengkapi profil domisili Anda.
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-5">
              <div className="text-xs font-extrabold text-[#245A91] mb-1">2. Lampirkan Foto & Lokasi</div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Unggah 1–5 foto bukti lapangan, pilih kategori kejadian, dan tentukan titik koordinat
                pada peta Bandar Lampung.
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-5">
              <div className="text-xs font-extrabold text-[#245A91] mb-1">3. Pantau Laporan & Bukti</div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Dapatkan nomor laporan unik (contoh: LPB-2026-00412) untuk memantau progres hingga
                bukti selesai diunggah.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-bold text-[#173B67]">Kanal Pengaduan Resmi Dishub Lainnya:</span>
            <Link href="/kanal-resmi/loket" className="px-3.5 py-2 rounded-xl bg-[#F4F6F8] hover:bg-[#EAF3FB] text-xs font-semibold text-[#173B67]">
              Loket Pelayanan Dishub (Tatap Muka)
            </Link>
            <Link href="/kanal-resmi/pusat-bantuan" className="px-3.5 py-2 rounded-xl bg-[#F4F6F8] hover:bg-[#EAF3FB] text-xs font-semibold text-[#173B67]">
              Pusat Bantuan & Email Resmi
            </Link>
          </div>
          <Link href="/" className="text-xs font-bold text-[#245A91] hover:underline">
            Kembali ke Beranda Utama
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

