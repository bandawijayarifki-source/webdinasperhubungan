import React from "react";
import Link from "next/link";
import { Building2, Clock, Mail, MapPin, PhoneCall } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function KontakPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div>
          <div className="text-xs font-bold text-[#245A91] uppercase tracking-wider mb-1">
            Kontak Resmi
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
            Hubungi Dinas Perhubungan Kota Bandar Lampung
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Informasi alamat kantor, jam layanan tatap muka, dan kanal bantuan resmi LAPORPARKIR BL.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#EAF3FB] text-[#245A91] flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-[#173B67]">Kantor & Loket Pelayanan</h2>
                <p className="text-xs text-slate-500">Dinas Perhubungan Kota Bandar Lampung</p>
              </div>
            </div>

            <div className="space-y-3 text-sm text-slate-700 pt-2 border-t border-slate-100">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#245A91] shrink-0 mt-1" />
                <span>
                  Komplek Pelayanan Dinas Perhubungan Kota Bandar Lampung, Jl. Zainal Abidin Pagar
                  Alam, Bandar Lampung, Provinsi Lampung.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#245A91] shrink-0 mt-1" />
                <span>
                  Senin – Kamis: 08:00 – 15:30 WIB <br />
                  Jumat: 08:00 – 15:00 WIB (Istirahat 12:00 – 13:00 WIB)
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#245A91] shrink-0" />
                <span>dishub@bandarlampungkota.go.id</span>
              </div>
              <div className="flex items-center gap-2.5">
                <PhoneCall className="w-4 h-4 text-[#C43D3D] shrink-0" />
                <span>
                  Darurat Kecelakaan / Lalu Lintas Mendesak: <strong>112</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <h2 className="font-bold text-[#173B67] text-lg">Pilih Kanal Layanan yang Sesuai</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Untuk laporan kejadian parkir liar, jukir liar, atau angkutan dan area terminal,
                gunakan <strong>Portal Web LAPORPARKIR BL</strong> agar langsung mendapat nomor
                laporan otomatis.
              </p>
              <div className="space-y-2">
                <Link
                  href="/buat-pengaduan"
                  className="block w-full text-center px-4 py-2.5 rounded-xl bg-[#173B67] text-white text-sm font-bold hover:bg-[#245A91]"
                >
                  Buat Pengaduan Online (24 Jam)
                </Link>
                <Link
                  href="/kanal-resmi/pusat-bantuan"
                  className="block w-full text-center px-4 py-2.5 rounded-xl border border-[#245A91] text-[#245A91] text-sm font-bold hover:bg-[#EAF3FB]"
                >
                  Kirim Pertanyaan Bantuan Akun
                </Link>
                <Link
                  href="/kanal-resmi/loket"
                  className="block w-full text-center px-4 py-2.5 rounded-xl bg-[#F4F6F8] text-[#173B67] text-sm font-semibold hover:bg-slate-200"
                >
                  Panduan Loket Tatap Muka Dishub
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

