import React from "react";
import Link from "next/link";
import { Building2, Clock, MapPin } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function LoketDishubPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="text-xs text-slate-500 flex items-center gap-2">
          <Link href="/" className="hover:text-[#173B67]">Beranda</Link>
          <span>/</span>
          <span className="font-semibold text-[#173B67]">Kanal Resmi: Loket Pelayanan Dishub</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="pb-6 border-b border-slate-200">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#EAF3FB] text-[#173B67] mb-2">
              <Clock className="w-3.5 h-3.5" /> Senin – Jumat, 08:00 – 15:30 WIB
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
              Loket Pelayanan Pengaduan Dishub Bandar Lampung
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-3xl">
              Layanan penyampaian pengaduan secara tatap muka langsung di Kantor Dinas Perhubungan
              Kota Bandar Lampung bagi warga yang memerlukan pendampingan langsung.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#173B67] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#245A91]" />
                Alamat & Jam Operasional Loket
              </h2>
              <div className="text-sm text-slate-700 space-y-2">
                <p className="font-semibold">Kantor Dinas Perhubungan Kota Bandar Lampung</p>
                <p className="flex items-start gap-2 text-slate-600">
                  <MapPin className="w-4 h-4 text-[#245A91] shrink-0 mt-0.5" />
                  Jl. Zainal Abidin Pagar Alam / Komplek Pelayanan Terpadu Kota Bandar Lampung, Lampung.
                </p>
                <div className="pt-2 border-t border-slate-200">
                  <div className="font-semibold text-[#173B67]">Jam Pelayanan Tatap Muka</div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Senin – Kamis: 08:00 – 15:30 WIB • Jumat: 08:00 – 15:00 WIB (Istirahat 12:00 – 13:00 WIB).
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200">
                  <div className="font-semibold text-[#173B67]">Yang Perlu Disiapkan</div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Nomor HP aktif, lokasi kejadian, dan foto pendukung (jika ada) untuk didaftarkan ke
                    nomor laporan LAPORPARKIR BL.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#173B67]">Alur Pengaduan di Loket Pelayanan</h2>
              <div className="space-y-3">
                {[
                  {
                    no: "01",
                    text: "Datang ke Meja Layanan Pengaduan Dishub dan sampaikan kendala perparkiran atau lalu lintas.",
                  },
                  {
                    no: "02",
                    text: "Petugas loket membantu menginput laporan ke sistem LAPORPARKIR BL beserta lokasi & foto bukti.",
                  },
                  {
                    no: "03",
                    text: "Anda menerima struk/nomor laporan resmi (LPB-2026-xxxxx) untuk dilacak kapan saja melalui portal web.",
                  },
                ].map((step) => (
                  <div key={step.no} className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
                    <span className="text-xs font-extrabold px-2 py-1 rounded-lg bg-[#173B67] text-[#F2C230]">
                      {step.no}
                    </span>
                    <p className="text-sm text-slate-700 leading-relaxed">{step.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-bold text-[#173B67]">Kanal Pengaduan Resmi Dishub Lainnya:</span>
            <Link href="/kanal-resmi/portal-web" className="px-3.5 py-2 rounded-xl bg-[#F4F6F8] hover:bg-[#EAF3FB] text-xs font-semibold text-[#173B67]">
              Portal Web LAPORPARKIR BL (24 Jam)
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

