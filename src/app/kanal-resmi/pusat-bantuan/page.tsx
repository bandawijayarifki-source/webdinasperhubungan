"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Mail, Send } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function PusatBantuanPage() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [topic, setTopic] = useState("Kendala Login & Pendaftaran Akun");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessCode(null);
    try {
      const res = await fetch("/api/help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, topic, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim pesan bantuan.");
      } else {
        setSuccessCode(data.helpTicket.reference_code);
        setName("");
        setContact("");
        setMessage("");
      }
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="text-xs text-slate-500 flex items-center gap-2">
          <Link href="/" className="hover:text-[#173B67]">Beranda</Link>
          <span>/</span>
          <span className="font-semibold text-[#173B67]">Kanal Resmi: Pusat Bantuan & Email</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="pb-6 border-b border-slate-200">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#EAF3FB] text-[#173B67] mb-2">
              <Mail className="w-3.5 h-3.5" /> Respons pada Hari Kerja
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
              Pusat Bantuan & Email Resmi Dishub
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-3xl">
              Bantuan kendala login, pemulihan akun masyarakat, pertanyaan seputar status laporan,
              atau korespondensi resmi instansi Dinas Perhubungan Kota Bandar Lampung.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-5 space-y-3">
                <h2 className="text-sm font-bold text-[#173B67]">Kontak Elektronik Resmi</h2>
                <div className="rounded-xl bg-white border border-blue-200 p-4">
                  <div className="text-xs text-slate-500">Email Resmi Pengaduan & Bantuan</div>
                  <div className="text-sm font-bold text-[#173B67] mt-0.5 break-all">
                    dishub@bandarlampungkota.go.id
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Sertakan nomor laporan (jika sudah melapor) atau email/nomor HP terdaftar apabila
                  membutuhkan bantuan kendala akun.
                </p>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-[#D98B16] shrink-0 mt-0.5" />
                  <span>
                    <strong>Penting:</strong> Untuk laporan pelanggaran parkir di lapangan, tetap
                    gunakan tombol <strong>Buat Pengaduan</strong> agar langsung tercatat dalam
                    sistem peta &amp; nomor laporan otomatis.
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <h2 className="text-base font-bold text-[#173B67] mb-3">Kirim Pertanyaan Bantuan</h2>
              {successCode && (
                <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900 flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#21865B] shrink-0 mt-0.5" />
                  <div>
                    Pesan bantuan Anda berhasil dikirim dengan nomor referensi{" "}
                    <strong>{successCode}</strong>. Tim admin Dishub akan merespons pada hari kerja.
                  </div>
                </div>
              )}
              {error && (
                <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-[#C43D3D]">
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Masukkan nama Anda"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                      Email / No. HP Aktif *
                    </label>
                    <input
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="email@contoh.com / 0812..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                    Topik Bantuan
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option>Kendala Login &amp; Pendaftaran Akun</option>
                    <option>Pemulihan Akun Masyarakat</option>
                    <option>Pertanyaan Status Laporan</option>
                    <option>Korespondensi Resmi / Lainnya</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                    Pesan / Uraian Kendala *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Jelaskan kendala atau pertanyaan Anda..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white text-sm font-bold cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? "Mengirim..." : "Kirim Pesan Bantuan"}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

