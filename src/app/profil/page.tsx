"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  FileText,
  MapPin,
  Printer,
  Search,
  Star,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { StatusBadge } from "@/components/StatusBadge";
import { BANDAR_LAMPUNG_KECAMATAN } from "@/lib/constants";
import { CitizenUser, Complaint } from "@/lib/types";

async function compressAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 360;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas gagal."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Berkas gambar tidak dapat dibaca."));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Gagal membaca berkas."));
    reader.readAsDataURL(file);
  });
}

export default function ProfilPage() {
  const router = useRouter();
  const [user, setUser] = useState<CitizenUser | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"riwayat" | "profil">("riwayat");
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);

  // Profile form state
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [kecamatan, setKecamatan] = useState("");
  const [kelurahan, setKelurahan] = useState("");
  const [alamat, setAlamat] = useState("");
  const [jenisKelamin, setJenisKelamin] = useState<"Laki-laki" | "Perempuan" | "">("");
  const [tanggalLahir, setTanggalLahir] = useState("");
  const [pekerjaan, setPekerjaan] = useState("");
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Supplement & Feedback states
  const [supplementNote, setSupplementNote] = useState("");
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [allowPublic, setAllowPublic] = useState(true);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const loadData = async () => {
    const authRes = await fetch("/api/auth/me");
    const authData = await authRes.json();
    if (!authData.user) {
      router.replace("/login?next=/profil");
      return;
    }
    setUser(authData.user);
    setNama(authData.user.nama || "");
    setEmail(authData.user.email || "");
    setAvatarUrl(authData.user.avatar_url || "");
    setKecamatan(authData.user.kecamatan || "");
    setKelurahan(authData.user.kelurahan || "");
    setAlamat(authData.user.alamat || "");
    setJenisKelamin(authData.user.jenis_kelamin || "");
    setTanggalLahir(authData.user.tanggal_lahir || "");
    setPekerjaan(authData.user.pekerjaan || "");

    const cmpRes = await fetch("/api/complaints?mine=1");
    const cmpData = await cmpRes.json();
    const list: Complaint[] = cmpData.complaints || [];
    setComplaints(list);
    if (list[0] && !selectedTicket) setSelectedTicket(list[0].ticket_number);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama,
          email,
          avatar_url: avatarUrl,
          kecamatan,
          kelurahan,
          alamat,
          jenis_kelamin: jenisKelamin,
          tanggal_lahir: tanggalLahir,
          pekerjaan,
          privacy_accepted: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        window.dispatchEvent(new Event("laporparkir:user-updated"));
        setProfileMsg({ type: "ok", text: "Data profil berhasil diperbarui." });
      } else {
        setProfileMsg({ type: "err", text: data.error || "Gagal memperbarui profil." });
      }
    } catch {
      setProfileMsg({ type: "err", text: "Koneksi gagal saat menyimpan profil." });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setProfileMsg({
        type: "err",
        text: "Format foto tidak didukung. Pilih gambar JPG, PNG, atau WEBP.",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileMsg({ type: "err", text: "Ukuran file foto maksimal 5 MB." });
      return;
    }

    setProfileMsg(null);
    setUploadingAvatar(true);
    try {
      const compressed = await compressAvatarFile(file);
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          avatar_url: compressed,
          privacy_accepted: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAvatarUrl(compressed);
        setUser(data.user);
        window.dispatchEvent(new Event("laporparkir:user-updated"));
        setProfileMsg({ type: "ok", text: "Foto profil berhasil diperbarui." });
      } else {
        setProfileMsg({ type: "err", text: data.error || "Gagal menyimpan foto profil." });
      }
    } catch {
      setProfileMsg({ type: "err", text: "Gagal memproses foto profil." });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setProfileMsg(null);
    setUploadingAvatar(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          avatar_url: "",
          privacy_accepted: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAvatarUrl("");
        setUser(data.user);
        window.dispatchEvent(new Event("laporparkir:user-updated"));
        setProfileMsg({ type: "ok", text: "Foto profil berhasil dihapus." });
      } else {
        setProfileMsg({ type: "err", text: data.error || "Gagal menghapus foto profil." });
      }
    } catch {
      setProfileMsg({ type: "err", text: "Koneksi gagal saat menghapus foto profil." });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSupplement = async (ticket: string) => {
    setActionMsg(null);
    const res = await fetch(`/api/complaints/${encodeURIComponent(ticket)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "supplement",
        supplement_note: supplementNote,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setSupplementNote("");
      setActionMsg("Kelengkapan informasi berhasil dikirim ke Super Admin Dishub.");
      await loadData();
    } else {
      setActionMsg(data.error || "Gagal mengirim kelengkapan.");
    }
  };

  const handleFeedback = async (ticket: string) => {
    setActionMsg(null);
    const res = await fetch(`/api/complaints/${encodeURIComponent(ticket)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "feedback",
        rating,
        review,
        allow_public_testimonial: allowPublic,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setReview("");
      setActionMsg("Terima kasih atas penilaian dan ulasan Anda.");
      await loadData();
    } else {
      setActionMsg(data.error || "Gagal menyimpan ulasan.");
    }
  };

  const activeComplaint =
    complaints.find((c) => c.ticket_number === selectedTicket) ?? complaints[0] ?? null;

  const optionalFilledCount = [
    user?.kecamatan,
    user?.kelurahan,
    user?.alamat,
    user?.jenis_kelamin,
    user?.tanggal_lahir,
    user?.pekerjaan,
  ].filter((v) => Boolean(v && String(v).trim())).length;
  const profileCompletionPct = Math.round(((3 + optionalFilledCount) / 9) * 100);
  const needsExtraProfileData = !user?.kecamatan || !user?.alamat;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <PublicHeader />
        <main className="flex-1 flex items-center justify-center text-sm text-slate-500">
          Memuat riwayat laporan dan profil...
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
              Pelacakan, Riwayat &amp; Profil
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Pantau perjalanan laporan pengaduan atau kelola laporan dan data diri Anda.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/lacak"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-[#173B67] hover:bg-slate-50"
            >
              <Search className="w-4 h-4" />
              <span>Lacak Laporan Publik</span>
            </Link>
            <button
              type="button"
              onClick={() => setActiveTab("riwayat")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                activeTab === "riwayat"
                  ? "bg-[#173B67] text-white"
                  : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Riwayat Laporan Saya ({complaints.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("profil")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                activeTab === "profil"
                  ? "bg-[#173B67] text-white"
                  : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Profil Masyarakat</span>
            </button>
          </div>
        </div>

        {needsExtraProfileData && activeTab === "riwayat" && (
          <div className="rounded-2xl bg-[#EAF3FB] border border-blue-200 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-[#173B67]">
              <strong>Profil Anda baru terisi {profileCompletionPct}%.</strong> Lengkapi alamat
              domisili, kecamatan, dan informasi tambahan Anda di menu Profil Masyarakat.
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("profil")}
              className="px-4 py-2 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Lengkapi Profil Sekarang
            </button>
          </div>
        )}

        {actionMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#21865B]" />
            <span>{actionMsg}</span>
          </div>
        )}

        {activeTab === "riwayat" ? (
          complaints.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">Anda belum memiliki laporan pengaduan.</p>
              <Link
                href="/buat-pengaduan"
                className="inline-block px-5 py-2.5 rounded-xl bg-[#173B67] text-white text-sm font-bold"
              >
                Buat Pengaduan Pertama
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-3">
                {complaints.map((c) => {
                  const active = c.ticket_number === activeComplaint?.ticket_number;
                  return (
                    <button
                      key={c.ticket_number}
                      type="button"
                      onClick={() => setSelectedTicket(c.ticket_number)}
                      className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                        active
                          ? "bg-white border-[#245A91] ring-2 ring-[#245A91]/20"
                          : "bg-white border-slate-200 hover:border-blue-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-sm font-extrabold text-[#173B67]">
                          {c.ticket_number}
                        </span>
                        <StatusBadge status={c.status} />
                      </div>
                      <div className="text-xs font-semibold text-[#263445]">{c.category_name}</div>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{c.description}</p>
                    </button>
                  );
                })}
              </div>

              {activeComplaint && (
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <div className="text-xs text-slate-500">Detail Laporan Milik Saya</div>
                      <div className="text-xl font-extrabold text-[#173B67]">
                        {activeComplaint.ticket_number}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {activeComplaint.status === "Selesai" && (
                        <Link
                          href={`/surat-bukti/${encodeURIComponent(activeComplaint.ticket_number)}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white text-xs font-bold"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#F2C230]" />
                          <span>Cetak Bukti Berkas (PDF)</span>
                        </Link>
                      )}
                      <StatusBadge status={activeComplaint.status} size="md" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-xs text-slate-500">Kategori</div>
                      <div className="font-semibold text-[#173B67]">
                        {activeComplaint.category_name}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Lokasi Kejadian</div>
                      <div className="font-semibold text-[#263445] flex items-start gap-1">
                        <MapPin className="w-4 h-4 text-[#245A91] shrink-0 mt-0.5" />
                        <span>
                          Kec. {activeComplaint.kecamatan} — {activeComplaint.address}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500 mb-1">Uraian Laporan</div>
                    <p className="text-sm text-[#263445] leading-relaxed bg-[#F4F6F8] p-3.5 rounded-xl border border-slate-200">
                      {activeComplaint.description}
                    </p>
                  </div>

                  {activeComplaint.media.length > 0 && (
                    <div>
                      <div className="text-xs font-bold text-[#173B67] mb-2">
                        Foto Bukti &amp; Tindak Lanjut
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {activeComplaint.media.map((m) => (
                          <div
                            key={m.id}
                            className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50"
                          >
                            <img
                              src={m.data_url}
                              alt={m.file_name}
                              className="w-full h-28 object-cover"
                            />
                            <div className="px-2 py-1 text-[10px] font-semibold text-slate-600 truncate">
                              {m.kind === "followup" ? "Bukti Selesai Dishub" : "Foto Pelapor"}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeComplaint.status === "Perlu Dilengkapi" && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-3">
                      <div className="flex items-start gap-2 text-xs text-amber-950">
                        <AlertCircle className="w-4 h-4 text-[#D98B16] shrink-0 mt-0.5" />
                        <div>
                          <strong>Permintaan Kelengkapan Admin:</strong>{" "}
                          {activeComplaint.clarification_request}
                        </div>
                      </div>
                      <textarea
                        rows={3}
                        value={supplementNote}
                        onChange={(e) => setSupplementNote(e.target.value)}
                        placeholder="Tuliskan informasi tambahan yang diminta admin..."
                        className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleSupplement(activeComplaint.ticket_number)}
                        className="px-4 py-2 rounded-xl bg-[#173B67] text-white text-xs font-bold cursor-pointer"
                      >
                        Kirim Kelengkapan Informasi
                      </button>
                    </div>
                  )}

                  {activeComplaint.status === "Selesai" && !activeComplaint.feedback && (
                    <div className="rounded-xl bg-[#EAF3FB] border border-blue-200 p-4 space-y-3">
                      <div className="text-sm font-bold text-[#173B67]">
                        Beri Penilaian Tindak Lanjut Dishub
                      </div>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setRating(n)}
                            className="cursor-pointer"
                            aria-label={`Beri ${n} bintang`}
                          >
                            <Star
                              className={`w-6 h-6 ${
                                n <= rating
                                  ? "text-[#F2C230] fill-current"
                                  : "text-slate-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        value={review}
                        onChange={(e) => setReview(e.target.value)}
                        placeholder="Tuliskan pengalaman atau ulasan singkat Anda..."
                        className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white text-sm"
                      />
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allowPublic}
                          onChange={(e) => setAllowPublic(e.target.checked)}
                        />
                        <span>Izinkan ulasan ditampilkan secara anonim di beranda publik</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleFeedback(activeComplaint.ticket_number)}
                        className="px-4 py-2 rounded-xl bg-[#21865B] text-white text-xs font-bold cursor-pointer"
                      >
                        Kirim Penilaian
                      </button>
                    </div>
                  )}

                  <div>
                    <div className="text-xs font-bold text-[#173B67] mb-2">Timeline Status</div>
                    <div className="space-y-2">
                      {activeComplaint.timeline
                        .slice()
                        .reverse()
                        .map((t) => (
                          <div
                            key={t.id}
                            className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-3 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <StatusBadge status={t.status} />
                              <span className="text-slate-500">
                                {new Date(t.created_at).toLocaleString("id-ID", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <p className="text-slate-700">{t.note_public}</p>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 max-w-3xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-[#173B67]">Data Diri Masyarakat</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Lengkapi informasi domisili dan data tambahan yang belum diisi saat registrasi.
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="w-28 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#21865B] transition-all"
                    style={{ width: `${profileCompletionPct}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-[#173B67]">
                  {profileCompletionPct}% Lengkap
                </span>
              </div>
            </div>

            {profileMsg && (
              <div
                className={`rounded-xl px-4 py-2.5 text-sm border ${
                  profileMsg.type === "ok"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-red-50 border-red-200 text-[#C43D3D]"
                }`}
              >
                {profileMsg.text}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {/* Foto Profil Upload */}
              <div className="rounded-2xl bg-[#F4F6F8] border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="relative w-20 h-20 rounded-full bg-[#173B67] text-white flex items-center justify-center overflow-hidden border-2 border-white shadow-sm shrink-0">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={nama || "Foto profil"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xl font-extrabold">
                      {(nama || user?.no_hp || "U")
                        .split(" ")
                        .slice(0, 2)
                        .map((s) => s[0]?.toUpperCase() || "")
                        .join("")}
                    </span>
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <div>
                    <div className="text-sm font-bold text-[#173B67] flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-[#245A91]" />
                      <span>Foto Profil</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Format JPG, PNG, atau WEBP (maks. 5 MB). Otomatis dikompresi agar ringan.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#245A91] hover:bg-[#173B67] text-white text-xs font-bold cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingAvatar
                          ? "Memproses..."
                          : avatarUrl
                            ? "Ganti Foto"
                            : "Upload Foto Profil"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleAvatarUpload}
                        disabled={uploadingAvatar}
                        className="sr-only"
                      />
                    </label>

                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        disabled={uploadingAvatar}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-[#C43D3D] text-xs font-bold cursor-pointer disabled:opacity-60"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus Foto</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1">
                    Alamat Email *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[#173B67]">
                      Nomor HP Terdaftar
                    </label>
                    {user?.no_hp && (
                      <span className="text-[11px] font-semibold text-[#21865B] inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Terdaftar
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled
                    value={user?.no_hp || "-"}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1">
                    Jenis Kelamin (Opsional)
                  </label>
                  <select
                    value={jenisKelamin}
                    onChange={(e) =>
                      setJenisKelamin(e.target.value as "Laki-laki" | "Perempuan" | "")
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="">Pilih Jenis Kelamin</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1">
                    Tanggal Lahir (Opsional)
                  </label>
                  <input
                    type="date"
                    value={tanggalLahir}
                    onChange={(e) => setTanggalLahir(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1">
                    Pekerjaan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={pekerjaan}
                    onChange={(e) => setPekerjaan(e.target.value)}
                    placeholder="Contoh: Karyawan Swasta / Mahasiswa"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-4">
                <div className="text-xs font-bold text-[#245A91] uppercase tracking-wide">
                  Informasi Domisili (Opsional)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#173B67] mb-1">
                      Kecamatan Domisili
                    </label>
                    <select
                      value={kecamatan}
                      onChange={(e) => setKecamatan(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="">Pilih Kecamatan Domisili</option>
                      {BANDAR_LAMPUNG_KECAMATAN.map((k) => (
                        <option key={k.name} value={k.name}>
                          {k.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#173B67] mb-1">
                      Kelurahan / Desa
                    </label>
                    <input
                      type="text"
                      value={kelurahan}
                      onChange={(e) => setKelurahan(e.target.value)}
                      placeholder="Contoh: Sidodadi"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1">
                    Alamat Lengkap Domisili
                  </label>
                  <textarea
                    rows={2}
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    placeholder="Contoh: Jl. Teuku Umar No. 18, RT 02 / RW 01"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                {savingProfile ? "Menyimpan..." : "Simpan Perubahan Profil"}
              </button>
            </form>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}

