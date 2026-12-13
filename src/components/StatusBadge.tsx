import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CopyCheck,
  FileEdit,
  GitMerge,
  HardHat,
  SearchCheck,
  Send,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { STATUS_META } from "@/lib/constants";
import { ComplaintStatus } from "@/lib/types";

export function StatusBadge({
  status,
  size = "sm",
}: {
  status: ComplaintStatus;
  size?: "sm" | "md";
}) {
  const meta = STATUS_META[status] ?? STATUS_META.Menunggu;

  const Icon = (() => {
    switch (status) {
      case "Draf":
        return FileEdit;
      case "Baru":
      case "Menunggu":
        return Clock;
      case "Diverifikasi":
      case "Verifikasi":
        return SearchCheck;
      case "Koordinasi":
        return GitMerge;
      case "Diteruskan ke Petugas":
      case "Disposisi":
        return Send;
      case "Dalam Penanganan":
      case "Proses":
      case "Tindak Lanjut":
        return HardHat;
      case "Menunggu Validasi":
      case "Validasi":
        return ShieldCheck;
      case "Selesai":
        return CheckCircle2;
      case "Perlu Dilengkapi":
        return AlertCircle;
      case "Duplikat":
        return CopyCheck;
      case "Ditolak":
        return XCircle;
      default:
        return Clock;
    }
  })();

  const padding = size === "md" ? "px-3 py-1.5 text-xs" : "px-2.5 py-1 text-[11px]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${meta.bgClass} ${meta.colorClass} ${meta.borderClass} ${padding}`}
    >
      <Icon className={size === "md" ? "w-3.5 h-3.5" : "w-3 h-3"} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

