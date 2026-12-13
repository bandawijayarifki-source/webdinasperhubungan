import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Eye, ShieldCheck, Target } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { DualBrandLockup } from "@/components/BrandLogos";

export default function TentangPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <DualBrandLockup />
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
              Tentang LAPORPARKIR BL
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              <strong>LAPORPARKIR BL</strong> adalah portal resmi pengaduan dan informasi layanan
              perhubungan serta perparkiran milik <strong>Dinas Perhubungan Kota Bandar Lampung</strong>.
              Sistem ini dibangun untuk menyediakan satu pintu digital yang mudah digunakan,
              transparan, dan dapat dipertanggungjawabkan dalam memantau tindak lanjut pengaduan
              masyarakat.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#EAF3FB]/70 border border-blue-200 p-5">
              <Target className="w-6 h-6 text-[#245A91] mb-2" />
              <h2 className="font-bold text-[#173B67] text-sm">Satu Pintu Terstruktur</h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Laporan dilengkapi kategori, foto bukti, waktu kejadian, dan titik lokasi agar tim
                Dishub dapat menindaklanjuti secara tepat sasaran.
              </p>
            </div>
            <div className="rounded-xl bg-[#EAF3FB]/70 border border-blue-200 p-5">
              <Eye className="w-6 h-6 text-[#245A91] mb-2" />
              <h2 className="font-bold text-[#173B67] text-sm">Pelacakan Laporan Transparan</h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Setiap laporan mendapat nomor laporan unik yang dapat dilacak oleh siapa saja tanpa
                harus masuk akun.
              </p>
            </div>
            <div className="rounded-xl bg-[#EAF3FB]/70 border border-blue-200 p-5">
              <ShieldCheck className="w-6 h-6 text-[#21865B] mb-2" />
              <h2 className="font-bold text-[#173B67] text-sm">Privasi Pelapor Terjaga</h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Identitas pelapor dan koordinat presisi disamarkan dari halaman publik maupun peta
                sebaran kota.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-5 space-y-2.5">
            <h2 className="text-base font-bold text-[#173B67]">Prinsip Layanan Kami</h2>
            <ul className="space-y-2 text-sm text-slate-700">
              {[
                "Setiap perubahan status laporan tercatat dalam timeline dan audit log sistem.",
                "Bukti tindak lanjut diverifikasi oleh Super Admin Dishub sebelum dipublikasikan.",
                "Masyarakat dapat melihat pengumuman resmi, statistik agregat, serta memberikan penilaian setelah laporan selesai.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#21865B] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/cara-melapor"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#173B67] text-white text-sm font-bold hover:bg-[#245A91]"
            >
              <span>Pelajari Cara Melapor</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/kanal"
              className="px-5 py-2.5 rounded-xl border border-[#245A91] text-[#245A91] text-sm font-bold hover:bg-[#EAF3FB]"
            >
              Lihat Cakupan Layanan
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

