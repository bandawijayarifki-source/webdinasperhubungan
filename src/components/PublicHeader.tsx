"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { DualBrandLockup } from "./BrandLogos";
import { AdminUser, CitizenUser } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/tentang", label: "Tentang Kami" },
  { href: "/cara-melapor", label: "Cara Melapor" },
  { href: "/statistik", label: "Data Pengaduan" },
  { href: "/peta", label: "Peta Laporan" },
  { href: "/faq", label: "FAQ" },
  { href: "/kontak", label: "Kontak" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<CitizenUser | null>(null);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchMe = () => {
      fetch("/api/auth/me")
        .then((r) => r.json())
        .then((data) => {
          if (active) {
            setUser(data.user ?? null);
            setAdmin(data.admin ?? null);
            setLoaded(true);
          }
        })
        .catch(() => {
          if (active) setLoaded(true);
        });
    };
    fetchMe();
    const handleUserUpdated = () => fetchMe();
    window.addEventListener("laporparkir:user-updated", handleUserUpdated);
    return () => {
      active = false;
      window.removeEventListener("laporparkir:user-updated", handleUserUpdated);
    };
  }, [pathname]);

  const handleBuatPengaduan = () => {
    if (!loaded) {
      router.push("/buat-pengaduan");
      return;
    }
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (!user.profile_completed) {
      router.push("/daftar");
      return;
    }
    router.push("/buat-pengaduan");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setUser(null);
    setAdmin(null);
    window.dispatchEvent(new Event("laporparkir:user-updated"));
    router.push("/");
    router.refresh();
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between min-h-16 py-2 gap-3">
            <Link href="/" className="flex items-center shrink-0 focus:outline-none">
              <DualBrandLockup compact />
            </Link>

            <nav className="hidden xl:flex items-center gap-0.5" aria-label="Navigasi utama">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-2.5 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${isActive
                        ? "bg-[#EAF3FB] text-[#173B67] font-semibold"
                        : "text-slate-600 hover:text-[#173B67] hover:bg-slate-100"
                      }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden md:flex items-center gap-2 shrink-0">
              {admin && (
                <Link
                  href="/admin"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                    pathname.startsWith("/admin")
                      ? "bg-[#173B67] text-[#F2C230] shadow-xs"
                      : "bg-[#EAF3FB] text-[#173B67] border border-blue-200 hover:bg-blue-100"
                  }`}
                  title={`${admin.nama} (${admin.role_label})`}
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  <span>Panel Admin</span>
                </Link>
              )}

              {user && (
                <Link
                  href="/profil"
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#EAF3FB] text-[#173B67] text-sm font-semibold hover:bg-blue-100 transition-colors whitespace-nowrap"
                >
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.nama || "Foto profil"}
                      className="w-6 h-6 rounded-full object-cover border border-blue-200 shrink-0"
                    />
                  ) : (
                    <UserCheck className="w-4 h-4 text-[#21865B] shrink-0" />
                  )}
                  <span className="max-w-[120px] truncate">
                    {user.nama || user.no_hp}
                  </span>
                </Link>
              )}

              {user || admin ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#C43D3D] hover:bg-red-50 transition-colors cursor-pointer whitespace-nowrap"
                  title="Keluar akun"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Keluar</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg border border-[#245A91] text-[#245A91] text-sm font-semibold hover:bg-[#EAF3FB] transition-colors whitespace-nowrap"
                >
                  Login
                </Link>
              )}

              {!pathname.startsWith("/admin") && (
                <button
                  type="button"
                  onClick={handleBuatPengaduan}
                  className="px-3.5 py-2 rounded-lg bg-[#173B67] hover:bg-[#245A91] text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Buat Pengaduan
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="xl:hidden p-2 rounded-lg text-[#173B67] hover:bg-slate-100 shrink-0"
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            <nav className="grid grid-cols-2 gap-1.5" aria-label="Menu seluler">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium ${isActive
                        ? "bg-[#EAF3FB] text-[#173B67] font-semibold"
                        : "text-slate-700 hover:bg-slate-100"
                      }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/lacak"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Lacak Laporan
              </Link>
              <Link
                href="/kanal"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Kanal Layanan
              </Link>
            </nav>

            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row flex-wrap gap-2">
              {admin && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-lg bg-[#173B67] text-[#F2C230] text-sm font-bold"
                >
                  Panel Admin ({admin.nama})
                </Link>
              )}
              {user && (
                <Link
                  href="/profil"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-lg bg-[#EAF3FB] text-[#173B67] text-sm font-semibold"
                >
                  Profil & Riwayat ({user.nama || user.no_hp})
                </Link>
              )}
              {user || admin ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="px-4 py-2.5 rounded-lg border border-red-200 text-[#C43D3D] text-sm font-semibold"
                >
                  Keluar
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-lg border border-[#245A91] text-[#245A91] text-sm font-semibold"
                >
                  Masuk Portal
                </Link>
              )}
              {!pathname.startsWith("/admin") && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleBuatPengaduan();
                  }}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-[#173B67] text-white text-sm font-semibold"
                >
                  Buat Pengaduan
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {showAuthModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-gate-title"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#EAF3FB] text-[#173B67] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                aria-label="Tutup dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 id="auth-gate-title" className="mt-4 text-lg font-bold text-[#173B67]">
              Silakan masuk atau daftar untuk membuat laporan.
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Untuk mencegah laporan palsu dan memastikan status tindak lanjut dapat disampaikan,
              pelapor wajib masuk atau mendaftar akun terverifikasi terlebih dahulu.
            </p>

            <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2.5 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-[#D98B16] shrink-0 mt-0.5" />
              <span>
                Pelacakan laporan tetap dapat dilakukan tanpa login melalui menu{" "}
                <strong>Lacak Laporan</strong>.
              </span>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <Link
                href="/login?next=/buat-pengaduan"
                onClick={() => setShowAuthModal(false)}
                className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white text-sm font-semibold transition-colors"
              >
                Masuk Akun
              </Link>
              <Link
                href="/daftar"
                onClick={() => setShowAuthModal(false)}
                className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#EAF3FB] hover:bg-blue-100 text-[#173B67] border border-blue-200 text-sm font-semibold transition-colors"
              >
                Daftar Baru
              </Link>
              <Link
                href="/lacak"
                onClick={() => setShowAuthModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold text-center transition-colors"
              >
                Lacak Laporan
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

