import React from "react";
import Link from "next/link";
import { Lock, ShieldCheck, UserCheck } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function PrivasiPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="text-xs text-slate-500 flex items-center gap-2">
          <Link href="/" className="hover:text-[#173B67]">Beranda</Link>
          <span>/</span>
          <span className="font-semibold text-[#173B67]">Kebijakan Privasi & Ketentuan Layanan</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-[#21865B] mb-2">
              <ShieldCheck className="w-4 h-4" /> Kepatuhan UU Pelindungan Data Pribadi
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
              Kebijakan Privasi & Perlindungan Data Pelapor
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              Dinas Perhubungan Kota Bandar Lampung berkomitmen melindungi kerahasiaan identitas dan
              data pribadi masyarakat sesuai Undang-Undang Pelindungan Data Pribadi (UU PDP).
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-5">
              <h2 className="text-base font-bold text-[#173B67] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#245A91]" />
                1. Minimisasi Data yang Dikumpulkan
              </h2>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                LAPORPARKIR BL hanya meminta data dasar yang diperlukan untuk verifikasi akun dan
                penyampaian status tindak lanjut, yaitu nama lengkap, email aktif, nomor HP, serta
                data domisili opsional di profil. Nomor Induk Kependudukan (NIK/KTP) tidak diminta
                pada rilis ini.
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-5">
              <h2 className="text-base font-bold text-[#173B67] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#21865B]" />
                2. Penyamaran Data pada Halaman Publik & Peta
              </h2>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                Nama pelapor, nomor HP, alamat rinci, foto sensitif, dan catatan internal admin tidak
                pernah ditampilkan pada halaman pelacakan laporan publik maupun peta sebaran laporan.
                Peta publik hanya menampilkan data teragregasi per kecamatan.
              </p>
            </div>

            <div className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-5">
              <h2 className="text-base font-bold text-[#173B67] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#D98B16]" />
                3. Opsi Laporan Privat & Pernyataan Kebenaran
              </h2>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                Pelapor dapat mengaktifkan opsi Laporan Privat saat mengisi pengaduan. Setiap laporan
                yang dikirim wajib disertai persetujuan pernyataan bahwa informasi adalah benar dan
                bukan kondisi darurat (layanan darurat tetap melalui 112).
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <Link href="/login" className="text-sm font-bold text-[#245A91] hover:underline">
              ← Kembali ke Portal Login
            </Link>
            <Link
              href="/kanal-resmi/pusat-bantuan"
              className="px-4 py-2 rounded-xl bg-[#173B67] text-white text-sm font-semibold hover:bg-[#245A91]"
            >
              Hubungi Pusat Bantuan
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

