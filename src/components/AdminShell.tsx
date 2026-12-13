"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  ShieldCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { PublicHeader } from "./PublicHeader";
import { AdminUser } from "@/lib/types";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard & Pengaduan", icon: LayoutDashboard },
  { href: "/admin/peta", label: "Peta Laporan", icon: Map },
  { href: "/admin/kelola", label: "Tim, Kategori & Konten", icon: Wrench },
  { href: "/admin/laporan", label: "Laporan & Audit Log", icon: FileSpreadsheet },
  { href: "/admin/pengguna", label: "Masyarakat & Akun Admin", icon: Users },
];

export function AdminShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    const loginTarget = `/login?mode=admin&next=${encodeURIComponent(pathname || "/admin")}`;
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((data) => {
        if (!data.admin) {
          router.replace(loginTarget);
          return;
        }
        setAdmin(data.admin);
        setChecking(false);
      })
      .catch(() => router.replace(loginTarget));
  }, [pathname, router]);

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    window.dispatchEvent(new Event("laporparkir:user-updated"));
    router.push("/login");
    router.refresh();
  };

  if (checking) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F4F6F8]">
        <PublicHeader />
        <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
          Memverifikasi sesi Admin Dishub...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F8]">
      <PublicHeader />

      <div className="flex-1 flex min-w-0">
        {/* Desktop Navy Admin Sidebar */}
        <aside className="hidden lg:flex lg:w-68 lg:flex-col bg-[#173B67] text-white shrink-0 no-print">
          <div className="px-5 py-4 border-b border-white/15">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#F2C230]">
              Panel Pengelola Dishub
            </div>
            <div className="text-xs text-sky-100/80 mt-0.5 truncate">{admin?.nama}</div>
          </div>

          <nav className="flex-1 p-4 space-y-1.5" aria-label="Navigasi Panel Admin">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#245A91] text-white shadow-xs border border-white/15"
                      : "text-sky-100/85 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-[#F2C230]" : ""}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/15 space-y-3">
            <div className="rounded-xl bg-white/10 p-3 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[#F2C230]">
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Aktif</span>
              </div>
              <div className="text-sky-100 mt-1">{admin?.role_label}</div>
              <div className="text-[11px] text-sky-200/75 truncate">{admin?.email}</div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-red-500/80 text-xs font-bold transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar Akun</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4 no-print">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNav(!mobileNav)}
                className="lg:hidden p-2 rounded-lg text-[#173B67] hover:bg-slate-100"
                aria-label="Menu Admin"
              >
                {mobileNav ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-extrabold text-[#173B67] truncate">
                  {title}
                </h1>
                <p className="text-xs text-slate-500 truncate hidden sm:block">{subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/"
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#173B67] hover:bg-slate-50"
              >
                Lihat Beranda Publik
              </Link>
            </div>
          </div>

          {mobileNav && (
            <div className="lg:hidden bg-[#173B67] text-white p-4 space-y-1.5 no-print">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNav(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-white/10"
                  >
                    <Icon className="w-4 h-4 text-[#F2C230]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}

          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
