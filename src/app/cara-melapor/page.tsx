import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Camera, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function CaraMelaporPage() {
  const steps = [
    {
      no: "1",
      title: "Masuk atau Daftar Akun Masyarakat",
      desc: "Daftarkan akun baru dengan nama lengkap, email aktif, nomor HP, dan password Anda, lalu masuk untuk mulai membuat pengaduan.",
    },
    {
      no: "2",
      title: "Pilih Kategori Pengaduan",
      desc: "Tentukan kategori yang sesuai seperti Parkir Liar & Bahu Jalan, Jukir Liar & Pungutan Parkir, atau Angkutan & Area Terminal.",
    },
    {
      no: "3",
      title: "Unggah Foto Bukti Lapangan",
      desc: "Lampirkan minimal 1 foto dan maksimal 5 foto kondisi lapangan (JPG/PNG). Sistem mengompresi foto otomatis; hindari memotret wajah atau data pribadi sensitif.",
    },
    {
      no: "4",
      title: "Isi Deskripsi, Waktu & Titik Lokasi",
      desc: "Tuliskan uraian kejadian (20–1.000 karakter), waktu kejadian, kecamatan, patokan alamat, serta tandai titik lokasi pada peta Bandar Lampung.",
    },
    {
      no: "5",
      title: "Periksa Pratinjau & Pernyataan Kebenaran",
      desc: "Tinjau ringkasan laporan di panel pratinjau. Anda juga dapat mengaktifkan opsi Laporan Privat agar identitas disembunyikan dari publik.",
    },
    {
      no: "6",
      title: "Kirim & Pantau Nomor Laporan",
      desc: "Simpan nomor laporan unik (contoh: LPB-2026-00412) untuk melacak perkembangan penanganan hingga selesai dan tervalidasi.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-[#245A91] uppercase tracking-wider mb-1">
              Panduan Pengaduan
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
              Cara Melapor di LAPORPARKIR BL
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Ikuti 6 langkah ringkas berikut agar laporan Anda cepat diverifikasi oleh Super Admin
              Dishub Kota Bandar Lampung.
            </p>
          </div>
          <Link
            href="/buat-pengaduan"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white text-sm font-bold shrink-0"
          >
            <span>Mulai Buat Pengaduan</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {steps.map((s) => (
            <div key={s.no} className="bg-white rounded-2xl border border-slate-200 p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#173B67] text-[#F2C230] font-extrabold text-lg flex items-center justify-center shrink-0">
                {s.no}
              </div>
              <div>
                <h2 className="font-bold text-[#173B67] text-base">{s.title}</h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#EAF3FB]/70 border border-blue-200 rounded-2xl p-5 space-y-2">
            <Camera className="w-5 h-5 text-[#245A91]" />
            <h3 className="text-sm font-bold text-[#173B67]">Tips Foto yang Baik</h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              Ambil dari posisi aman di trotoar. Sertakan konteks rambu atau nama jalan terdekat agar
              tim lapangan cepat mengenali lokasi.
            </p>
          </div>
          <div className="bg-[#EAF3FB]/70 border border-blue-200 rounded-2xl p-5 space-y-2">
            <MapPin className="w-5 h-5 text-[#245A91]" />
            <h3 className="text-sm font-bold text-[#173B67]">Akurasi Titik Lokasi</h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              Gunakan fitur GPS atau klik peta Bandar Lampung dan lengkapi patokan gedung/simpang.
            </p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-[#21865B]" />
            <h3 className="text-sm font-bold text-[#173B67]">Opsi Laporan Privat</h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              Identitas pelapor dapat disembunyikan dari publik dan hanya terlihat oleh Super Admin
              Dishub yang berwenang.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#D98B16] shrink-0 mt-0.5" />
          <p className="text-sm text-amber-950">
            <strong>Bukan Kanal Darurat:</strong> Untuk kondisi darurat kecelakaan lalu lintas atau
            keadaan mendesak yang mengancam keselamatan jiwa, segera hubungi layanan darurat resmi{" "}
            <strong>112</strong>.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <CheckCircle2 className="w-5 h-5 text-[#21865B]" />
            <span>Sudah pernah melapor? Cek perkembangan laporan Anda sekarang.</span>
          </div>
          <Link href="/lacak" className="text-sm font-bold text-[#245A91] hover:underline">
            Buka Halaman Lacak Laporan →
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

