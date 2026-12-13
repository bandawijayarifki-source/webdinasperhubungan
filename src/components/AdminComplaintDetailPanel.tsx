"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  History,
  Image as ImageIcon,
  MapPin,
  Navigation,
  Paperclip,
  Printer,
  Radio,
  Send,
  ShieldCheck,
  User,
  Users,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  getRecommendedTeamId,
  normalizeWorkflowStatus,
  WORKFLOW_STATUSES,
} from "@/lib/constants";
import { Complaint, ComplaintStatus, FieldTeam } from "@/lib/types";
import { BandarLampungMap } from "./BandarLampungMap";
import { StatusBadge } from "./StatusBadge";

export interface AdminComplaintDetailData extends Complaint {
  reporter?: {
    id: string;
    nama: string;
    no_hp: string;
    alamat: string;
    kecamatan: string;
  } | null;
}

interface FollowupUploadItem {
  file_name: string;
  data_url: string;
  mime_type: string;
  file_size: number;
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "Ukuran standar";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const STEP_LABELS: Array<{ status: ComplaintStatus; short: string }> = [
  { status: "Baru", short: "Laporan Baru" },
  { status: "Dalam Penanganan", short: "Ditangani" },
  { status: "Selesai", short: "Selesai" },
];

export function AdminComplaintDetailPanel({
  complaint,
  fieldTeams,
  hideEmbeddedMap = false,
  onUpdated,
  onFeedback,
}: {
  complaint: AdminComplaintDetailData | null;
  fieldTeams: FieldTeam[];
  hideEmbeddedMap?: boolean;
  onUpdated: () => Promise<void> | void;
  onFeedback?: (feedback: { type: "ok" | "err"; text: string }) => void;
}) {
  const [selectedStatus, setSelectedStatus] = useState<ComplaintStatus>("Dalam Penanganan");
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [instruction, setInstruction] = useState("");
  const [publicNote, setPublicNote] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [followupProofs, setFollowupProofs] = useState<FollowupUploadItem[]>([]);
  const [isDraggingProof, setIsDraggingProof] = useState(false);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [localMsg, setLocalMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [mediaFilter, setMediaFilter] = useState<"all" | "evidence" | "followup">("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);

  const activeTeams = fieldTeams.filter((t) => t.active);

  useEffect(() => {
    if (!complaint) return;
    const normalized = normalizeWorkflowStatus(complaint.status);
    const recommendedTeam = getRecommendedTeamId(complaint.category_id, complaint.category_name);
    const defaultNext: ComplaintStatus =
      normalized === "Baru"
        ? "Dalam Penanganan"
        : normalized === "Dalam Penanganan"
          ? "Selesai"
          : normalized;

    setSelectedStatus(defaultNext);
    setSelectedTeamId(complaint.assignment?.field_team_id || recommendedTeam || activeTeams[0]?.id || "");
    setInstruction(complaint.assignment?.instruction || complaint.assignment?.note || "");
    setPublicNote("");
    setRejectionReason(complaint.rejection_reason || "");
    setFollowupProofs([]);
    setShowAdvancedOptions(false);
    setMediaFilter("all");
    setLightboxIndex(null);
    setLightboxZoomed(false);
    setLocalMsg(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complaint?.ticket_number, complaint?.status, fieldTeams]);

  const orderedMedia = complaint
    ? [
        ...complaint.media.filter((m) => m.kind === "evidence"),
        ...complaint.media.filter((m) => m.kind === "followup"),
      ]
    : [];

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
        setLightboxZoomed(false);
      } else if (e.key === "ArrowRight" && orderedMedia.length > 1) {
        setLightboxZoomed(false);
        setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % orderedMedia.length));
      } else if (e.key === "ArrowLeft" && orderedMedia.length > 1) {
        setLightboxZoomed(false);
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + orderedMedia.length) % orderedMedia.length
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, orderedMedia.length]);

  if (!complaint) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-8 text-center text-sm text-slate-500">
        Pilih salah satu laporan untuk melihat detail, lokasi, dan alur tindak lanjut.
      </div>
    );
  }

  const normalizedStatus = normalizeWorkflowStatus(complaint.status);
  const recommendedTeamId = getRecommendedTeamId(complaint.category_id, complaint.category_name);
  const recommendedTeam = activeTeams.find((t) => t.id === recommendedTeamId);
  const evidenceMedia = complaint.media.filter((m) => m.kind === "evidence");
  const followupMedia = complaint.media.filter((m) => m.kind === "followup");
  const visibleMedia =
    mediaFilter === "evidence"
      ? evidenceMedia
      : mediaFilter === "followup"
        ? followupMedia
        : orderedMedia;

  const activeLightboxItem =
    lightboxIndex !== null && orderedMedia[lightboxIndex] ? orderedMedia[lightboxIndex] : null;

  const currentStepIdx = STEP_LABELS.findIndex((s) => s.status === normalizedStatus);

  const appendFollowupFiles = (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    list.slice(0, 4).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setFollowupProofs((prev) => [
          ...prev.slice(0, 3),
          {
            file_name: file.name,
            data_url: String(reader.result),
            mime_type: file.type || "image/jpeg",
            file_size: file.size,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFollowupUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      appendFollowupFiles(e.target.files);
      e.target.value = "";
    }
  };

  const submitStatusUpdate = async (
    targetStatus: ComplaintStatus,
    overrides?: {
      actor_role?: "Super Admin Dishub" | "Petugas Lapangan";
      note_public?: string;
      instruction?: string;
      rejection_reason?: string;
      attachProof?: boolean;
    }
  ) => {
    setSaving(true);
    setLocalMsg(null);
    try {
      const payload = {
        status: targetStatus,
        field_team_id: selectedTeamId || undefined,
        instruction: (overrides?.instruction ?? instruction).trim() || undefined,
        note_internal: (overrides?.instruction ?? instruction).trim() || undefined,
        note_public: (overrides?.note_public ?? publicNote).trim() || undefined,
        rejection_reason: (overrides?.rejection_reason ?? rejectionReason).trim() || undefined,
        actor_role: overrides?.actor_role,
        followup_media:
          (overrides?.attachProof ?? true) && followupProofs.length > 0
            ? followupProofs
            : undefined,
      };

      const res = await fetch(
        `/api/admin/complaints/${encodeURIComponent(complaint.ticket_number)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Gagal memperbarui tindak lanjut laporan.";
        setLocalMsg({ type: "err", text: msg });
        onFeedback?.({ type: "err", text: msg });
      } else {
        const msg = `Laporan ${complaint.ticket_number} diperbarui ke status "${targetStatus}" dan tercatat di Riwayat Aktivitas.`;
        setLocalMsg({ type: "ok", text: msg });
        onFeedback?.({ type: "ok", text: msg });
        setFollowupProofs([]);
        setPublicNote("");
        await onUpdated();
      }
    } catch {
      const msg = "Gagal menghubungi server saat menyimpan tindak lanjut.";
      setLocalMsg({ type: "err", text: msg });
      onFeedback?.({ type: "err", text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const actorRole =
      selectedStatus === "Dalam Penanganan" || selectedStatus === "Selesai"
        ? "Petugas Lapangan"
        : "Super Admin Dishub";
    await submitStatusUpdate(selectedStatus, { actor_role: actorRole });
  };

  const gmapsUrl = `https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`;
  const gmapsRouteUrl = `https://www.google.com/maps/dir/?api=1&destination=${complaint.latitude},${complaint.longitude}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* 1. Header Ticket & Status */}
      <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-[#F8FAFC] to-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="text-lg font-extrabold text-[#173B67] tracking-tight whitespace-nowrap">
              {complaint.ticket_number}
            </span>
            {complaint.location_source === "sherlok_gps" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1A73E8] border border-blue-200 font-bold text-[11px] whitespace-nowrap">
                <Radio className="w-3 h-3" />
                Sherlok GPS
                {complaint.location_accuracy_m ? ` (±${complaint.location_accuracy_m}m)` : ""}
              </span>
            )}
          </div>
          <StatusBadge status={complaint.status} size="md" />
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
          <span className="font-bold text-[#245A91]">{complaint.category_name}</span>
          <span>•</span>
          <span>Kec. {complaint.kecamatan}</span>
          <span>•</span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Clock className="w-3.5 h-3.5" />
            {new Date(complaint.created_at).toLocaleString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        {/* Simple 3-Step Workflow Progress Bar */}
        {normalizedStatus === "Ditolak" ? (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#A32B2B] flex items-start gap-2">
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>Laporan Ditolak:</strong>{" "}
              {complaint.rejection_reason || "Laporan tidak memenuhi ketentuan penanganan Dishub."}
            </div>
          </div>
        ) : (
          <div className="pt-1">
            <div className="grid grid-cols-3 gap-2">
              {STEP_LABELS.map((step, idx) => {
                const isDone = currentStepIdx > idx || normalizedStatus === "Selesai";
                const isCurrent = currentStepIdx === idx && normalizedStatus !== "Selesai";
                return (
                  <div
                    key={step.status}
                    className={`rounded-xl px-3 py-2 text-center border text-xs font-bold transition-colors ${
                      isCurrent
                        ? "bg-[#173B67] text-white border-[#173B67] shadow-2xs"
                        : isDone
                          ? "bg-emerald-50 text-[#156242] border-emerald-200"
                          : "bg-slate-50 text-slate-400 border-slate-200"
                    }`}
                  >
                    <div className="opacity-75 text-[10px]">Tahap {idx + 1}</div>
                    <div>{step.short}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Feedback Banner */}
      {localMsg && (
        <div
          className={`mx-5 mt-4 rounded-xl px-3.5 py-2.5 text-xs font-medium border flex items-start gap-2 ${
            localMsg.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-[#C43D3D]"
          }`}
        >
          {localMsg.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 text-[#21865B] shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{localMsg.text}</span>
        </div>
      )}

      {/* 3. Unified Single-View Body */}
      <div className="p-5 space-y-6">
        {/* BAGIAN 1: DETAIL, BUKTI & LOKASI */}
        <section className="space-y-4 text-xs">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
            <FileText className="w-4 h-4 text-[#0B66FF]" />
            <h3 className="text-sm font-extrabold text-[#173B67]">Detail &amp; Lokasi Laporan</h3>
          </div>
            {/* Reporter & Assigned Team Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#245A91]" />
                  <span>Pelapor (Khusus Admin)</span>
                </div>
                <div className="font-bold text-[#173B67] text-sm">
                  {complaint.reporter?.nama || "Warga Pelapor"}
                </div>
                <div className="text-slate-600">{complaint.reporter?.no_hp || "-"}</div>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#245A91]" />
                  <span>Tim Petugas Ditugaskan</span>
                </div>
                <div className="font-bold text-[#173B67] text-sm">
                  {complaint.assignment?.field_team_name || "Belum ditentukan"}
                </div>
                <div className="text-slate-600 line-clamp-2">
                  {complaint.assignment?.instruction ||
                    complaint.assignment?.note ||
                    `Rekomendasi kategori: ${recommendedTeam?.name || "Tim Patroli"}`}
                </div>
              </div>
            </div>

            {/* Chronology */}
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Kronologi Pengaduan
              </div>
              <p className="text-sm text-[#263445] leading-relaxed">{complaint.description}</p>
            </div>

            {/* Evidence & Follow-up Media */}
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
              <div className="px-4 py-3 bg-[#F8FAFC] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#EAF3FB] text-[#173B67] flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#173B67] tracking-tight">
                      Foto Bukti &amp; Dokumentasi
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {evidenceMedia.length} bukti pelapor • {followupMedia.length} dokumentasi petugas
                    </div>
                  </div>
                </div>

                {complaint.media.length > 0 && (
                  <div className="inline-flex items-center rounded-lg bg-white border border-slate-200 p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setMediaFilter("all")}
                      className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                        mediaFilter === "all"
                          ? "bg-[#173B67] text-white"
                          : "text-slate-600 hover:text-[#173B67]"
                      }`}
                    >
                      Semua ({complaint.media.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaFilter("evidence")}
                      className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                        mediaFilter === "evidence"
                          ? "bg-[#245A91] text-white"
                          : "text-slate-600 hover:text-[#173B67]"
                      }`}
                    >
                      Pelapor ({evidenceMedia.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaFilter("followup")}
                      className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                        mediaFilter === "followup"
                          ? "bg-[#21865B] text-white"
                          : "text-slate-600 hover:text-[#21865B]"
                      }`}
                    >
                      Petugas ({followupMedia.length})
                    </button>
                  </div>
                )}
              </div>

              <div className="p-3.5">
                {visibleMedia.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center space-y-1.5">
                    <ImageIcon className="w-7 h-7 text-slate-400 mx-auto" />
                    <div className="text-xs font-bold text-slate-600">
                      {complaint.media.length === 0
                        ? "Belum ada foto bukti terlampir"
                        : mediaFilter === "followup"
                          ? "Belum ada foto dokumentasi penanganan petugas"
                          : "Belum ada foto bukti dari pelapor"}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {mediaFilter === "followup"
                        ? "Tim petugas dapat mengunggah dokumentasi lapangan pada panel tindak lanjut di bawah."
                        : "Foto bukti akan tampil di sini beserta fitur perbesar dan unduh."}
                    </p>
                  </div>
                ) : (
                  <div
                    className={`grid gap-3 ${
                      visibleMedia.length === 1
                        ? "grid-cols-1"
                        : "grid-cols-1 sm:grid-cols-2"
                    }`}
                  >
                    {visibleMedia.map((m) => {
                      const isFollowup = m.kind === "followup";
                      const orderedIdx = orderedMedia.findIndex((item) => item.id === m.id);
                      const uploadedStr = new Date(m.uploaded_at).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      });
                      return (
                        <div
                          key={m.id}
                          className={`group rounded-xl border overflow-hidden transition-all shadow-2xs hover:shadow-md ${
                            isFollowup
                              ? "border-emerald-200 bg-emerald-50/20 hover:border-[#21865B]"
                              : "border-slate-200 bg-slate-50/40 hover:border-[#245A91]"
                          }`}
                        >
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              setLightboxZoomed(false);
                              setLightboxIndex(orderedIdx >= 0 ? orderedIdx : 0);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setLightboxZoomed(false);
                                setLightboxIndex(orderedIdx >= 0 ? orderedIdx : 0);
                              }
                            }}
                            className={`relative w-full overflow-hidden bg-slate-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#245A91] ${
                              visibleMedia.length === 1 ? "h-56 sm:h-64" : "h-40"
                            }`}
                            aria-label={`Perbesar ${m.file_name}`}
                          >
                            <img
                              src={m.data_url}
                              alt={m.file_name}
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/25 opacity-80 group-hover:opacity-100 transition-opacity" />

                            {/* Top badge & quick actions */}
                            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold shadow-xs backdrop-blur-xs ${
                                  isFollowup
                                    ? "bg-[#21865B]/95 text-white"
                                    : "bg-[#173B67]/95 text-white"
                                }`}
                              >
                                {isFollowup ? (
                                  <CheckCircle2 className="w-3 h-3" />
                                ) : (
                                  <Camera className="w-3 h-3 text-[#F2C230]" />
                                )}
                                <span>{isFollowup ? "Dokumentasi Petugas" : "Bukti Pelapor"}</span>
                              </span>

                              <div className="flex items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/95 text-[#173B67] text-[10px] font-bold shadow-xs">
                                  <ZoomIn className="w-3 h-3" />
                                  <span className="hidden sm:inline">Perbesar</span>
                                </span>
                                <a
                                  href={m.data_url}
                                  download={m.file_name || `bukti-${complaint.ticket_number}.jpg`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white/95 hover:bg-white text-[#173B67] shadow-xs transition-colors"
                                  title="Unduh Foto"
                                  aria-label={`Unduh ${m.file_name}`}
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>

                            {/* Bottom quick hint */}
                            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] text-white/95">
                              <span className="font-semibold truncate pr-2">
                                {m.file_name}
                              </span>
                              <span className="shrink-0 text-[10px] font-medium bg-black/45 px-2 py-0.5 rounded-md">
                                {formatFileSize(m.file_size)}
                              </span>
                            </div>
                          </div>

                          <div
                            className={`px-3 py-2 border-t flex items-center justify-between gap-2 text-[11px] ${
                              isFollowup
                                ? "bg-emerald-50/70 border-emerald-100 text-emerald-900"
                                : "bg-white border-slate-100 text-slate-600"
                            }`}
                          >
                            <span className="inline-flex items-center gap-1 truncate">
                              <Clock className="w-3 h-3 shrink-0 opacity-70" />
                              <span>{uploadedStr} WIB</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setLightboxZoomed(false);
                                setLightboxIndex(orderedIdx >= 0 ? orderedIdx : 0);
                              }}
                              className="font-bold text-[#245A91] hover:underline shrink-0 cursor-pointer"
                            >
                              Lihat Detail →
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Location & Sherlok */}
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-[#173B67] flex items-center gap-1.5">
                  <MapPin
                    className={`w-4 h-4 ${
                      complaint.location_source === "sherlok_gps"
                        ? "text-[#1A73E8]"
                        : "text-[#C43D3D]"
                    }`}
                  />
                  <span>Lokasi Kejadian</span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-slate-600">
                  {complaint.latitude}, {complaint.longitude}
                </span>
              </div>

              <div className="text-slate-700 leading-relaxed">
                <strong>Kec. {complaint.kecamatan}</strong> — {complaint.address}
                {complaint.location_shared_at && (
                  <div className="text-[11px] text-[#1A73E8] font-semibold mt-1">
                    Sherlok GPS langsung dikirim pada{" "}
                    {new Date(complaint.location_shared_at).toLocaleString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                )}
              </div>

              {!hideEmbeddedMap && (
                <BandarLampungMap
                  mode="preview"
                  pickedLat={complaint.latitude}
                  pickedLng={complaint.longitude}
                  isLiveShare={complaint.location_source === "sherlok_gps"}
                  accuracyMeters={complaint.location_accuracy_m ?? null}
                  heightClass="h-[220px]"
                />
              )}

              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <a
                  href={gmapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] text-white font-bold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka Google Maps</span>
                </a>
                <a
                  href={gmapsRouteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-[#173B67] font-bold hover:bg-slate-50"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#21865B]" />
                  <span>Navigasi Rute</span>
                </a>
                {!hideEmbeddedMap && (
                  <Link
                    href={`/admin/peta?ticket=${encodeURIComponent(complaint.ticket_number)}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-[#173B67] font-bold hover:bg-slate-50"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#245A91]" />
                    <span>Peta Besar</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(gmapsUrl);
                      setCopiedLink(true);
                      window.setTimeout(() => setCopiedLink(false), 2000);
                    } catch {
                      // ignore
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-[#173B67] font-bold hover:bg-slate-50 cursor-pointer"
                >
                  {copiedLink ? (
                    <Check className="w-3.5 h-3.5 text-[#21865B]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#245A91]" />
                  )}
                  <span>{copiedLink ? "Tersalin" : "Salin Link"}</span>
                </button>
              </div>
            </div>
        </section>

        {/* BAGIAN 2: TINDAK LANJUT SIMPLE & KIRIM FOTO PETUGAS */}
        <section className="pt-2 border-t border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#0B66FF]" />
              <h3 className="text-sm font-extrabold text-[#173B67]">
                Penanganan &amp; Kirim Foto Petugas
              </h3>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#156242] border border-emerald-200">
              Langsung Selesai Tanpa Verifikasi
            </span>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
            {/* Tim Petugas Lapangan */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-8 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-bold text-[#173B67]">Tim Petugas Lapangan</label>
                  {recommendedTeam && selectedTeamId !== recommendedTeam.id && (
                    <button
                      type="button"
                      onClick={() => setSelectedTeamId(recommendedTeam.id)}
                      className="text-[11px] font-bold text-[#245A91] hover:underline cursor-pointer"
                    >
                      Pakai Rekomendasi
                    </button>
                  )}
                </div>
                <select
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-[#173B67] focus:border-[#245A91] focus:outline-none"
                >
                  <option value="">-- Pilih Tim Petugas Dishub --</option>
                  {activeTeams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                      {t.id === recommendedTeamId ? " (Rekomendasi)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              {normalizedStatus === "Baru" && (
                <div className="sm:col-span-4">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      submitStatusUpdate("Dalam Penanganan", { actor_role: "Super Admin Dishub" })
                    }
                    className="w-full py-2.5 px-3 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white font-bold text-xs cursor-pointer disabled:opacity-60 transition-colors"
                  >
                    Tugaskan Tim
                  </button>
                </div>
              )}
            </div>

            {/* Officer Documentation Upload — Kirim Foto Langsung Selesai */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingProof(true);
              }}
              onDragLeave={() => setIsDraggingProof(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingProof(false);
                if (e.dataTransfer.files?.length) {
                  appendFollowupFiles(e.dataTransfer.files);
                }
              }}
              className={`rounded-2xl border-2 border-dashed p-4 space-y-3 transition-colors ${
                isDraggingProof
                  ? "border-[#21865B] bg-emerald-50"
                  : "border-emerald-200 bg-emerald-50/40"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-white border border-emerald-200 text-[#21865B] flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-[#173B67] leading-snug">
                      Kirim Foto Bukti Penanganan Petugas
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      Cukup unggah foto hasil penanganan lalu klik Selesaikan — langsung berstatus
                      Selesai tanpa verifikasi ulang.
                    </div>
                  </div>
                </div>

                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#21865B] text-[#156242] hover:bg-emerald-50 text-xs font-bold cursor-pointer shrink-0 transition-colors shadow-2xs">
                  <Camera className="w-3.5 h-3.5" />
                  <span>Pilih / Ambil Foto</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    multiple
                    onChange={handleFollowupUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {followupProofs.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {followupProofs.map((proof, idx) => (
                    <div
                      key={`${proof.file_name}-${idx}`}
                      className="flex items-center gap-2.5 rounded-xl bg-white border border-emerald-200 p-2 shadow-2xs"
                    >
                      <img
                        src={proof.data_url}
                        alt={proof.file_name}
                        className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-[#173B67] truncate">
                          {proof.file_name}
                        </div>
                        <div className="text-[10px] text-[#21865B] font-semibold">
                          {formatFileSize(proof.file_size)} • Siap dikirim
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setFollowupProofs((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#C43D3D] hover:bg-red-50 cursor-pointer"
                        aria-label={`Hapus ${proof.file_name}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <input
                  type="text"
                  value={publicNote}
                  onChange={(e) => setPublicNote(e.target.value)}
                  placeholder="Catatan singkat penanganan (opsional, misal: Lokasi sudah ditertibkan)..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs text-[#263445] focus:border-[#21865B] focus:outline-none"
                />
              </div>

              {normalizedStatus !== "Ditolak" && (
                <button
                  type="button"
                  disabled={saving || (followupProofs.length === 0 && followupMedia.length === 0)}
                  onClick={() =>
                    submitStatusUpdate("Selesai", { actor_role: "Petugas Lapangan" })
                  }
                  className="w-full py-3 rounded-xl bg-[#21865B] hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {saving
                      ? "Mengirim Foto & Menyelesaikan..."
                      : followupProofs.length > 0 || followupMedia.length > 0
                        ? "Kirim Foto & Selesaikan Laporan"
                        : "Unggah Foto Penanganan Dulu untuk Selesai"}
                  </span>
                </button>
              )}
            </div>

            {/* Collapsible Advanced Admin Controls */}
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowAdvancedOptions((v) => !v)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-600 hover:text-[#173B67] cursor-pointer"
              >
                <span>Opsi Lanjutan Admin (Ubah Status Manual / Tolak Laporan)</span>
                <span className="text-[11px] text-[#245A91]">
                  {showAdvancedOptions ? "Tutup" : "Buka"}
                </span>
              </button>

              {showAdvancedOptions && (
                <div className="p-3.5 pt-1 border-t border-slate-200 space-y-3 bg-white">
                  <div className="space-y-1.5">
                    <label className="block font-bold text-[#173B67]">Status Manual</label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value as ComplaintStatus)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold text-[#173B67]"
                    >
                      {WORKFLOW_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-[#173B67]">
                      Instruksi Internal untuk Petugas (Opsional)
                    </label>
                    <textarea
                      rows={2}
                      value={instruction}
                      onChange={(e) => setInstruction(e.target.value)}
                      placeholder="Catatan internal antar admin & petugas..."
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>

                  {selectedStatus === "Ditolak" && (
                    <div className="space-y-1.5">
                      <label className="block font-bold text-[#C43D3D]">
                        Alasan Penolakan Laporan *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Tuliskan alasan penolakan yang jelas untuk pelapor..."
                        className="w-full px-3.5 py-2 rounded-xl border border-red-300 bg-red-50/40"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full py-2.5 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{saving ? "Menyimpan..." : `Simpan Status (${selectedStatus})`}</span>
                  </button>
                </div>
              )}
            </div>

            <Link
              href={`/surat-bukti/${encodeURIComponent(complaint.ticket_number)}`}
              target="_blank"
              className="w-full py-2.5 px-3 rounded-xl border border-slate-300 bg-[#F8FAFC] hover:bg-slate-100 text-[#173B67] text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>
                {complaint.status === "Selesai"
                  ? "Cetak Surat Bukti Penyelesaian (PDF)"
                  : "Pratinjau Berkas Kasus (PDF)"}
              </span>
            </Link>
          </form>
        </section>

        {/* BAGIAN 3: RIWAYAT AKTIVITAS */}
        <section className="pt-2 border-t border-slate-200 space-y-4 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="text-sm font-extrabold text-[#173B67] flex items-center gap-2">
              <History className="w-4 h-4 text-[#0B66FF]" />
              <span>Riwayat Proses &amp; Aktivitas Penanganan</span>
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              {complaint.timeline.length} catatan aktivitas
            </span>
          </div>

            <div className="relative pl-5 space-y-4 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {complaint.timeline
                .slice()
                .reverse()
                .map((item, idx) => (
                  <div key={item.id} className="relative">
                    <span
                      className={`absolute -left-5 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white shadow-2xs ${
                        idx === 0 ? "bg-[#173B67]" : "bg-[#245A91]/70"
                      }`}
                    />
                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusBadge status={item.status} />
                        <span className="text-[11px] text-slate-500">
                          {new Date(item.created_at).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <p className="text-slate-700 leading-relaxed">{item.note_public}</p>

                      {item.note_internal && (
                        <div className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] text-amber-950">
                          <strong>Catatan / Instruksi Internal:</strong> {item.note_internal}
                        </div>
                      )}

                      <div className="text-[11px] text-slate-500 font-medium">
                        Oleh: <strong className="text-[#173B67]">{item.actor_name}</strong> (
                        {item.actor_role})
                      </div>
                    </div>
                  </div>
                ))}
            </div>
        </section>
      </div>

      {/* Professional Lightbox Inspector Modal */}
      {activeLightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-xs p-3 sm:p-6"
          onClick={() => {
            setLightboxIndex(null);
            setLightboxZoomed(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Inspeksi Foto Bukti Laporan"
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Bar */}
            <div className="px-4 sm:px-5 py-3 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                    activeLightboxItem.kind === "followup"
                      ? "bg-emerald-50 text-[#156242] border border-emerald-200"
                      : "bg-[#EAF3FB] text-[#173B67] border border-blue-200"
                  }`}
                >
                  {activeLightboxItem.kind === "followup"
                    ? "Dokumentasi Petugas"
                    : "Foto Bukti Pelapor"}
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-[#173B67] truncate">
                    {activeLightboxItem.file_name}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Foto {(lightboxIndex ?? 0) + 1} dari {orderedMedia.length} •{" "}
                    {formatFileSize(activeLightboxItem.file_size)} •{" "}
                    {new Date(activeLightboxItem.uploaded_at).toLocaleString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    WIB
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLightboxZoomed((z) => !z)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#173B67] cursor-pointer"
                >
                  {lightboxZoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Normal</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Zoom Detail</span>
                    </>
                  )}
                </button>
                <a
                  href={activeLightboxItem.data_url}
                  download={
                    activeLightboxItem.file_name || `bukti-${complaint.ticket_number}.jpg`
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#173B67] hover:bg-[#245A91] text-white text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Unduh</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxIndex(null);
                    setLightboxZoomed(false);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  aria-label="Tutup pratinjau"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Stage */}
            <div className="relative bg-slate-950 flex-1 min-h-[280px] max-h-[65vh] overflow-auto flex items-center justify-center p-4">
              {orderedMedia.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setLightboxZoomed(false);
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev - 1 + orderedMedia.length) % orderedMedia.length
                    );
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#173B67] flex items-center justify-center shadow-lg cursor-pointer"
                  aria-label="Foto sebelumnya"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <img
                src={activeLightboxItem.data_url}
                alt={activeLightboxItem.file_name}
                onClick={() => setLightboxZoomed((z) => !z)}
                className={`rounded-lg transition-transform duration-200 cursor-zoom-in ${
                  lightboxZoomed
                    ? "scale-150 origin-center cursor-zoom-out max-w-none max-h-none"
                    : "max-h-[58vh] w-auto object-contain"
                }`}
              />

              {orderedMedia.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setLightboxZoomed(false);
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % orderedMedia.length
                    );
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#173B67] flex items-center justify-center shadow-lg cursor-pointer"
                  aria-label="Foto berikutnya"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Thumbnail Strip */}
            {orderedMedia.length > 1 && (
              <div className="px-4 py-2.5 bg-slate-100 border-t border-slate-200 flex items-center gap-2 overflow-x-auto">
                {orderedMedia.map((thumb, idx) => {
                  const isActive = idx === lightboxIndex;
                  return (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => {
                        setLightboxZoomed(false);
                        setLightboxIndex(idx);
                      }}
                      className={`relative w-14 h-11 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                        isActive
                          ? "border-[#173B67] ring-2 ring-[#245A91]/40"
                          : "border-transparent opacity-65 hover:opacity-100"
                      }`}
                      aria-label={`Lihat foto ${idx + 1}`}
                    >
                      <img
                        src={thumb.data_url}
                        alt={thumb.file_name}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

