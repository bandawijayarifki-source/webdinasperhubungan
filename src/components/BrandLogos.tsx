import React from "react";

export function DishubLogo({
  size = 38,
  darkBg = false,
  compact = false,
}: {
  size?: number;
  darkBg?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className="inline-flex items-center gap-2 shrink-0 whitespace-nowrap"
      aria-label="Logo Dinas Perhubungan Kota Bandar Lampung"
    >
      <div
        className={`shrink-0 flex items-center justify-center ${
          darkBg ? "bg-white rounded-lg p-1 shadow-2xs" : ""
        }`}
      >
        <img
          src="/logos/dishub.png"
          alt="Logo Dinas Perhubungan"
          style={{ width: size, height: size }}
          className="object-contain"
        />
      </div>
      <div className="leading-tight whitespace-nowrap">
        <div
          className={`${
            compact ? "text-[10px]" : "text-[11px]"
          } font-semibold uppercase tracking-wider ${
            darkBg ? "text-sky-200" : "text-[#245A91]"
          }`}
        >
          Dinas Perhubungan
        </div>
        <div
          className={`${compact ? "text-xs" : "text-xs sm:text-sm"} font-bold ${
            darkBg ? "text-white" : "text-[#173B67]"
          }`}
        >
          Kota Bandar Lampung
        </div>
      </div>
    </div>
  );
}

export function LaporParkirLogo({
  size = 38,
  darkBg = false,
  compact = false,
}: {
  size?: number;
  darkBg?: boolean;
  compact?: boolean;
}) {
  const heightPx = compact ? Math.max(28, size) : Math.max(40, size + 6);
  return (
    <div
      className="inline-flex items-center gap-2 shrink-0"
      aria-label="Logo Produk LAPORPARKIR BL"
    >
      <div
        className={`shrink-0 flex items-center justify-center ${
          darkBg ? "bg-white rounded-lg px-2 py-1 shadow-2xs" : ""
        }`}
      >
        <img
          src="/logos/laporparkir-bl.png"
          alt="LAPORPARKIR BL"
          style={{ height: heightPx, width: "auto" }}
          className="object-contain"
        />
      </div>
    </div>
  );
}

export function DualBrandLockup({
  darkBg = false,
  compact = false,
}: {
  darkBg?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 flex-nowrap shrink-0">
      <DishubLogo size={compact ? 28 : 38} darkBg={darkBg} compact={compact} />
      <span
        aria-hidden="true"
        className={`h-6 w-px shrink-0 ${darkBg ? "bg-white/25" : "bg-slate-300"}`}
      />
      <LaporParkirLogo size={compact ? 28 : 36} darkBg={darkBg} compact={compact} />
    </div>
  );
}

export function ServiceIllustration() {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#EAF3FB] via-white to-[#DCEBFA] border border-blue-100 p-3 sm:p-4 shadow-sm">
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
        <img
          src="/logos/gambar-kantor-dishub.png"
          alt="Kantor Dinas Perhubungan Kota Bandar Lampung"
          className="w-full h-auto object-cover block"
        />
      </div>
      <p className="mt-2.5 text-[11px] text-slate-600 text-center font-medium">
        Kantor Dinas Perhubungan Kota Bandar Lampung — Pusat Layanan Pengaduan LAPORPARKIR BL.
      </p>
    </div>
  );
}

