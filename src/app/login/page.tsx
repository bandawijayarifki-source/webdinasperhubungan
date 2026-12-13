"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { DualBrandLockup } from "@/components/BrandLogos";

interface GoogleAccountOption {
  id: string;
  nama: string;
  email: string;
  profile_completed: boolean;
  identity_provider: string;
}

const AVATAR_COLORS = [
  "bg-[#173B67]",
  "bg-[#21865B]",
  "bg-[#D98B16]",
  "bg-[#245A91]",
  "bg-[#7C3AED]",
];

function GoogleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode =
    searchParams.get("mode") === "admin" || (searchParams.get("next") || "").startsWith("/admin")
      ? "admin"
      : "citizen";
  const nextUrl = searchParams.get("next") || (initialMode === "admin" ? "/admin" : "/");

  const [portalMode, setPortalMode] = useState<"citizen" | "admin">(initialMode);
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [totp, setTotp] = useState("");
  const [requires2FA, setRequires2FA] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Google Account Chooser state
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleAccounts, setGoogleAccounts] = useState<GoogleAccountOption[]>([]);
  const [googleView, setGoogleView] = useState<"choose" | "add">("choose");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [newGoogleEmail, setNewGoogleEmail] = useState("");
  const [newGoogleName, setNewGoogleName] = useState("");

  const switchMode = (mode: "citizen" | "admin") => {
    setPortalMode(mode);
    setError(null);
    setRequires2FA(mode === "admin");
    if (mode === "citizen") {
      setTotp("");
    }
  };

  const fillDemoAdmin = () => {
    setIdentifier("superadmin@dishub.bandarlampungkota.go.id");
    setLoginPassword("DishubBL2026!");
    setTotp("749201");
    setRequires2FA(true);
    setError(null);
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier,
          password: loginPassword,
          totp: portalMode === "admin" || requires2FA ? totp : undefined,
          portalMode,
        }),
      });
      const data = await res.json();
      if (data.requires2FA) {
        setPortalMode("admin");
        setRequires2FA(true);
        setLoading(false);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Gagal masuk akun.");
      } else if (data.role === "admin") {
        window.dispatchEvent(new Event("laporparkir:user-updated"));
        const target = searchParams.get("next") || data.redirectTo || "/admin";
        router.push(target);
        router.refresh();
      } else if (data.needsProfileCompletion) {
        window.dispatchEvent(new Event("laporparkir:user-updated"));
        router.push("/daftar");
      } else {
        window.dispatchEvent(new Event("laporparkir:user-updated"));
        router.push(nextUrl);
        router.refresh();
      }
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setLoading(false);
    }
  };

  const openGoogleChooser = async () => {
    setShowGoogleModal(true);
    setGoogleView("choose");
    setGoogleError(null);
    setGoogleLoading(true);
    try {
      const res = await fetch("/api/auth/google");
      const data = await res.json();
      setGoogleAccounts(data.accounts || []);
    } catch {
      setGoogleError("Gagal memuat daftar akun Google.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSignInWithGoogleAccount = async (email: string, nama?: string) => {
    setGoogleLoading(true);
    setGoogleError(null);
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, nama }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGoogleError(data.error || "Login Google gagal.");
      } else {
        setShowGoogleModal(false);
        if (data.needsProfileCompletion) {
          router.push("/daftar");
        } else {
          router.push(nextUrl);
          router.refresh();
        }
      }
    } catch {
      setGoogleError("Gagal masuk menggunakan akun Google.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleAddGoogleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSignInWithGoogleAccount(newGoogleEmail, newGoogleName);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F6F8] p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="pb-4 border-b border-slate-100 flex justify-center">
          <DualBrandLockup compact />
        </div>

        <div className="text-center">
          <h1 className="text-xl font-extrabold text-[#173B67]">
            Portal Masuk LAPORPARKIR BL
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Satu portal terpadu untuk akun Masyarakat Pelapor dan Admin Dishub.
          </p>
        </div>

        {/* Role Switcher */}
        <div
          className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F4F6F8] border border-slate-200"
          role="tablist"
          aria-label="Pilih tipe akun"
        >
          <button
            type="button"
            role="tab"
            aria-selected={portalMode === "citizen"}
            onClick={() => switchMode("citizen")}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              portalMode === "citizen"
                ? "bg-white text-[#173B67] shadow-2xs border border-slate-200"
                : "text-slate-600 hover:text-[#173B67]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Masyarakat</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={portalMode === "admin"}
            onClick={() => switchMode("admin")}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              portalMode === "admin"
                ? "bg-[#173B67] text-white shadow-2xs"
                : "text-slate-600 hover:text-[#173B67]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Dishub</span>
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#C43D3D]">
            {error}
          </div>
        )}

        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#173B67] mb-1.5">
              {portalMode === "admin"
                ? "Email Resmi Instansi Dishub"
                : "Email atau Nomor HP Terdaftar"}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={portalMode === "admin" ? "email" : "text"}
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  portalMode === "admin"
                    ? "superadmin@dishub.bandarlampungkota.go.id"
                    : "Contoh: nama@email.com atau 081234567890"
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#173B67]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#173B67] mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showLoginPassword ? "text" : "password"}
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Masukkan kata sandi akun Anda"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-[#173B67]"
              />
              <button
                type="button"
                onClick={() => setShowLoginPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={showLoginPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
              >
                {showLoginPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {(portalMode === "admin" || requires2FA) && (
            <div>
              <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                Kode Verifikasi 2FA (Authenticator 6 Digit)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={totp}
                  onChange={(e) => setTotp(e.target.value.replace(/\D/g, ""))}
                  placeholder="Masukkan 6 digit kode 2FA"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold tracking-widest text-[#173B67]"
                />
              </div>
            </div>
          )}

          {portalMode === "admin" && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-950 space-y-2">
              <div className="flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-[#D98B16] shrink-0 mt-0.5" />
                <div>
                  <strong>Akun Demo Super Admin Dishub:</strong>
                  <br />
                  Email: <code>superadmin@dishub.bandarlampungkota.go.id</code>
                  <br />
                  Sandi: <code>DishubBL2026!</code> • 2FA: <code>749201</code>
                </div>
              </div>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="px-2.5 py-1 rounded-lg bg-amber-200/70 hover:bg-amber-200 text-[#173B67] font-bold text-[11px] cursor-pointer"
              >
                Isi Otomatis Akun Demo Admin
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
          >
            {loading
              ? "Memproses..."
              : portalMode === "admin" || requires2FA
                ? "Masuk ke Panel Admin Dishub"
                : "Masuk Akun"}
          </button>
        </form>

        {portalMode === "citizen" && (
          <>
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-200" />
              <span className="flex-shrink mx-3 text-xs text-slate-400">
                atau masuk menggunakan
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <button
              type="button"
              onClick={openGoogleChooser}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-[#263445] flex items-center justify-center gap-2.5 cursor-pointer shadow-2xs transition-colors"
            >
              <GoogleIcon />
              <span>Masuk dengan Akun Google</span>
            </button>

            <p className="text-center text-xs text-slate-500 pt-1">
              Belum memiliki akun?{" "}
              <Link href="/daftar" className="font-bold text-[#245A91] hover:underline">
                Daftar Akun Baru
              </Link>
            </p>
          </>
        )}

        <div className="pt-2 border-t border-slate-100 text-center">
          <Link href="/" className="text-xs font-semibold text-[#245A91] hover:underline">
            ← Kembali ke Beranda Portal
          </Link>
        </div>
      </div>

      {/* Google Account Chooser & Add Account Modal */}
      {showGoogleModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-chooser-title"
        >
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            {/* Google Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <GoogleIcon className="w-5 h-5" />
                <span className="text-sm font-semibold text-slate-700">
                  Masuk dengan Google
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup dialog Google"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {googleView === "choose" ? (
              <div className="p-6 space-y-4">
                <div className="text-center">
                  <h3 id="google-chooser-title" className="text-lg font-bold text-[#173B67]">
                    Pilih akun
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    untuk melanjutkan ke <strong>LAPORPARKIR BL</strong>
                  </p>
                </div>

                {googleError && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-[#C43D3D]">
                    {googleError}
                  </div>
                )}

                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
                  {googleLoading && googleAccounts.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      Memuat akun tersimpan...
                    </div>
                  ) : (
                    googleAccounts.map((acc, idx) => {
                      const initial = (acc.nama || acc.email)[0]?.toUpperCase() || "U";
                      const avatarBg = AVATAR_COLORS[idx % AVATAR_COLORS.length];
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          disabled={googleLoading}
                          onClick={() => handleSignInWithGoogleAccount(acc.email, acc.nama)}
                          className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#EAF3FB]/60 transition-colors text-left cursor-pointer disabled:opacity-60"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-full ${avatarBg} text-white font-bold text-sm flex items-center justify-center shrink-0`}
                            >
                              {initial}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[#173B67] truncate">
                                {acc.nama}
                              </div>
                              <div className="text-xs text-slate-500 truncate">{acc.email}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                acc.profile_completed
                                  ? "bg-emerald-50 text-[#21865B]"
                                  : "bg-amber-50 text-[#D98B16]"
                              }`}
                            >
                              {acc.profile_completed ? "Aktif" : "Lengkapi Profil"}
                            </span>
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          </div>
                        </button>
                      );
                    })
                  )}

                  {/* Add another Google account row */}
                  <button
                    type="button"
                    onClick={() => {
                      setGoogleError(null);
                      setGoogleView("add");
                    }}
                    className="w-full px-4 py-3 flex items-center gap-3 hover:bg-slate-50 transition-colors text-left cursor-pointer bg-slate-50/60"
                  >
                    <div className="w-9 h-9 rounded-full bg-slate-200 text-[#173B67] flex items-center justify-center shrink-0">
                      <UserPlus className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#173B67]">
                        Gunakan akun lain / Tambah akun
                      </div>
                      <div className="text-xs text-slate-500">
                        Masuk atau daftarkan email Google baru
                      </div>
                    </div>
                  </button>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed text-center">
                  Jika Anda memilih akun Google baru yang belum memiliki data domisili, sistem akan
                  mengarahkan Anda untuk melengkapi profil satu kali sebelum melapor.
                </p>
              </div>
            ) : (
              <form onSubmit={handleAddGoogleAccountSubmit} className="p-6 space-y-4">
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setGoogleError(null);
                      setGoogleView("choose");
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#245A91] hover:underline mb-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Kembali ke Pilih Akun
                  </button>
                  <h3 className="text-lg font-bold text-[#173B67]">Tambah Akun Google</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Masukkan alamat email Google dan nama lengkap Anda untuk melanjutkan ke
                    LAPORPARKIR BL.
                  </p>
                </div>

                {googleError && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-[#C43D3D]">
                    {googleError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                    Alamat Email Google *
                  </label>
                  <input
                    type="email"
                    required
                    value={newGoogleEmail}
                    onChange={(e) => setNewGoogleEmail(e.target.value)}
                    placeholder="contoh: nama.anda@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173B67] mb-1.5">
                    Nama Lengkap Akun Google *
                  </label>
                  <input
                    type="text"
                    required
                    value={newGoogleName}
                    onChange={(e) => setNewGoogleName(e.target.value)}
                    placeholder="Contoh: Andi Pratama"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setGoogleView("choose")}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={googleLoading}
                    className="px-5 py-2.5 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    {googleLoading ? "Memproses..." : "Lanjutkan dengan Akun Ini"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Memuat...</div>}>
      <LoginContent />
    </Suspense>
  );
}
