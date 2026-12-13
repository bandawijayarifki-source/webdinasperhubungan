import React from "react";
import Link from "next/link";
import { Mail, MapPin, PhoneCall, Shield } from "lucide-react";
import { DualBrandLockup } from "./BrandLogos";

export function PublicFooter() {
  return (
    <footer className="bg-[#173B67] text-slate-200 mt-auto no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-4">
            <DualBrandLockup darkBg />
            <p className="text-sm text-sky-100/90 leading-relaxed max-w-md">
              Portal resmi pengaduan perparkiran dan layanan lalu lintas masyarakat Kota Bandar
              Lampung yang dikelola oleh Dinas Perhubungan Kota Bandar Lampung.
            </p>
            <div className="space-y-2 text-xs text-sky-100/80 pt-1">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#F2C230] shrink-0 mt-0.5" />
                <span>
                  Komplek Pelayanan Dinas Perhubungan Kota Bandar Lampung, Jl. Zainal Abidin Pagar
                  Alam, Bandar Lampung
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#F2C230] shrink-0" />
                <span>dishub@bandarlampungkota.go.id (contoh kontak resmi)</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-[#F2C230] shrink-0" />
                <span>Layanan Darurat Lalu Lintas / Kecelakaan Mendesak: 112</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Navigasi Portal
            </h3>
            <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              <Link href="/" className="hover:text-[#F2C230] transition-colors">
                Beranda
              </Link>
              <Link href="/tentang" className="hover:text-[#F2C230] transition-colors">
                Tentang Kami
              </Link>
              <Link href="/cara-melapor" className="hover:text-[#F2C230] transition-colors">
                Cara Melapor
              </Link>
              <Link href="/statistik" className="hover:text-[#F2C230] transition-colors">
                Data Pengaduan
              </Link>
              <Link href="/peta" className="hover:text-[#F2C230] transition-colors">
                Peta Laporan
              </Link>
              <Link href="/kanal" className="hover:text-[#F2C230] transition-colors">
                Kanal Layanan
              </Link>
              <Link href="/berita" className="hover:text-[#F2C230] transition-colors">
                Pengumuman
              </Link>
              <Link href="/faq" className="hover:text-[#F2C230] transition-colors">
                FAQ
              </Link>
              <Link href="/kontak" className="hover:text-[#F2C230] transition-colors">
                Kontak
              </Link>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Kebijakan & Akses
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/lacak" className="hover:text-[#F2C230] transition-colors">
                  Lacak Laporan
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#F2C230] transition-colors">
                  Portal Masuk (Masyarakat &amp; Admin)
                </Link>
              </li>
              <li>
                <Link href="/privasi" className="hover:text-[#F2C230] transition-colors">
                  Perlindungan Data Pelapor
                </Link>
              </li>
              <li>
                <Link href="/kanal-resmi/pusat-bantuan" className="hover:text-[#F2C230] transition-colors">
                  Pusat Bantuan Akun &amp; Layanan
                </Link>
              </li>
              <li className="pt-2 border-t border-white/10">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-xs text-sky-200/80 hover:text-[#F2C230] transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Panel Admin Dishub</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sky-100/75">
          <p>© 2026 Dinas Perhubungan Kota Bandar Lampung — LAPORPARKIR BL.</p>
          <p>
            Seluruh data angka pada pratinjau desain ini mencakup data simulasi contoh untuk
            pengembangan sistem.
          </p>
        </div>
      </div>
    </footer>
  );
}

