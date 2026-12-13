"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  Printer,
  Radio,
  Search,
  Send,
  X,
} from "lucide-react";
import { AdminComplaintDetailPanel } from "@/components/AdminComplaintDetailPanel";
import { AdminShell } from "@/components/AdminShell";
import { StatusBadge } from "@/components/StatusBadge";
import { ALL_COMPLAINT_STATUSES } from "@/lib/constants";
import { HotspotLocation } from "@/lib/store";
import { Complaint, ComplaintStatus, FieldTeam } from "@/lib/types";

interface AdminComplaintRow extends Complaint {
  reporter: {
    id: string;
    nama: string;
    no_hp: string;
    alamat: string;
    kecamatan: string;
  } | null;
}

interface AdminStats {
  kpi: {
    total: number;
    baru: number;
    menunggu: number;
    diproses: number;
    selesai: number;
    ditolak: number;
    overdue: number;
  };
}

export default function AdminDashboardPage() {
  const [complaints, setComplaints] = useState<AdminComplaintRow[]>([]);
  const [hotspots, setHotspots] = useState<HotspotLocation[]>([]);
  const [fieldTeams, setFieldTeams] = useState<FieldTeam[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchQ, setSearchQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [corridorFilter, setCorridorFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const [bulkModalSpot, setBulkModalSpot] = useState<HotspotLocation | null>(null);
  const [bulkTeamId, setBulkTeamId] = useState("");
  const [bulkStatus, setBulkStatus] = useState<ComplaintStatus>("Diteruskan ke Petugas");
  const [bulkNotePublic, setBulkNotePublic] = useState("");
  const [bulkNoteInternal, setBulkNoteInternal] = useState("");

  const [selectedTicket, setSelectedTicket] = useState<string>("LPB-2026-00412");
  const [actionFeedback, setActionFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const loadComplaints = async () => {
    const params = new URLSearchParams();
    if (searchQ.trim()) params.set("q", searchQ.trim());
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (corridorFilter !== "all") params.set("corridor", corridorFilter);

    const res = await fetch(`/api/admin/complaints?${params.toString()}`);
    if (!res.ok) return;
    const data = await res.json();
    setComplaints(data.complaints || []);
    setHotspots(data.hotspots || []);
    setStats(data.stats || null);
    setFieldTeams(data.fieldTeams || []);
    setLoading(false);
  };

  useEffect(() => {
    loadComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, corridorFilter]);

  const activeRow =
    complaints.find((c) => c.ticket_number === selectedTicket) ?? complaints[0] ?? null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadComplaints();
  };

  const handleBulkHotspotAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkModalSpot) return;
    setSaving(true);
    setActionFeedback(null);
    try {
      const res = await fetch("/api/admin/complaints/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          corridor: bulkModalSpot.corridor,
          kecamatan: bulkModalSpot.kecamatan,
          status: bulkStatus,
          field_team_id: bulkTeamId || undefined,
          note_public: bulkNotePublic,
          note_internal: bulkNoteInternal,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionFeedback({ type: "err", text: data.error || "Tindak lanjut lokasi gagal." });
      } else {
        setActionFeedback({
          type: "ok",
          text: `${data.count} laporan di ${bulkModalSpot.corridor} (${data.tickets.join(", ")}) berhasil ditindaklanjuti ke status "${bulkStatus}" dan tercatat di Audit Log.`,
        });
        setBulkModalSpot(null);
        await loadComplaints();
      }
    } catch {
      setActionFeedback({ type: "err", text: "Gagal menghubungi server tindak lanjut lokasi." });
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(complaints.length / pageSize));
  const pagedRows = complaints.slice((page - 1) * pageSize, page * pageSize);

  return (
    <AdminShell
      title="Dashboard & Manajemen Pengaduan"
      subtitle="Pemantauan SLA, verifikasi laporan, disposisi tim lapangan, dan bukti tindak lanjut."
    >
      <div className="space-y-6">
        {/* 7 KPI Cards */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
            {[
              { label: "Total Pengaduan", value: stats.kpi.total, color: "text-[#173B67]" },
              { label: "Laporan Baru", value: stats.kpi.baru, color: "text-[#245A91]" },
              { label: "Menunggu Verifikasi", value: stats.kpi.menunggu, color: "text-[#D98B16]" },
              { label: "Sedang Diproses", value: stats.kpi.diproses, color: "text-[#245A91]" },
              { label: "Selesai", value: stats.kpi.selesai, color: "text-[#21865B]" },
              { label: "Ditolak", value: stats.kpi.ditolak, color: "text-[#C43D3D]" },
              { label: "Melewati SLA", value: stats.kpi.overdue, color: "text-[#C43D3D]" },
            ].map((k) => (
              <div
                key={k.label}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs"
              >
                <div className="text-[11px] font-semibold text-slate-500">{k.label}</div>
                <div className={`text-2xl font-extrabold mt-1 ${k.color}`}>
                  {k.value.toLocaleString("id-ID")}
                </div>
              </div>
            ))}
          </div>
        )}

        {actionFeedback && (
          <div
            className={`rounded-xl px-4 py-3 text-sm font-medium border flex flex-wrap items-center justify-between gap-2 ${
              actionFeedback.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-[#C43D3D]"
            }`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{actionFeedback.text}</span>
            </span>
            {activeRow && activeRow.status === "Selesai" && (
              <Link
                href={`/surat-bukti/${encodeURIComponent(activeRow.ticket_number)}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B67] hover:bg-[#245A91] text-white text-xs font-bold"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Surat Bukti PDF</span>
              </Link>
            )}
          </div>
        )}

        {/* Hotspot / Repeated Locations Section */}
        {hotspots.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#173B67] flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#D98B16]" />
                  Titik Lokasi Sering Terjadi Pengaduan (Prioritas Dishub)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pantau ruas jalan yang berulang kali dilaporkan warga dan lakukan disposisi tim
                  secara cepat atau terpadu.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {corridorFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => {
                      setCorridorFilter("all");
                      setPage(1);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reset Filter: {corridorFilter}
                  </button>
                )}
                <Link
                  href="/admin/peta"
                  className="px-3.5 py-1.5 rounded-lg bg-[#EAF3FB] text-[#173B67] text-xs font-bold hover:bg-blue-100"
                >
                  Buka Peta Titik Rawan →
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {hotspots.slice(0, 6).map((spot) => {
                const isActive = corridorFilter === spot.corridor;
                return (
                  <div
                    key={spot.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                      isActive
                        ? "border-[#245A91] bg-[#EAF3FB]/60 ring-2 ring-[#245A91]/20"
                        : "border-slate-200 bg-[#F4F6F8]/60 hover:border-blue-200"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#173B67]">
                          <MapPin className="w-4 h-4 text-[#C43D3D] shrink-0" />
                          <span>{spot.corridor}</span>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            spot.riskLevel === "Tinggi"
                              ? "bg-red-50 text-[#C43D3D] border border-red-200"
                              : "bg-amber-50 text-[#D98B16] border border-amber-200"
                          }`}
                        >
                          Rawan {spot.riskLevel}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Kec. {spot.kecamatan} • Dominan: {spot.dominantCategory}
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-bold text-[#173B67]">
                          {spot.totalFrequency}x kejadian
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded font-bold ${
                            spot.pendingLiveCount > 0
                              ? "bg-amber-100 text-amber-900"
                              : "bg-emerald-50 text-[#21865B]"
                          }`}
                        >
                          {spot.pendingLiveCount} laporan aktif menunggu/proses
                        </span>
                        {spot.overdueCount > 0 && (
                          <span className="px-2 py-0.5 rounded bg-red-100 text-[#C43D3D] font-bold">
                            {spot.overdueCount} lewat SLA
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/80">
                      <button
                        type="button"
                        onClick={() => {
                          setCorridorFilter(isActive ? "all" : spot.corridor);
                          setPage(1);
                          if (spot.tickets[0]) setSelectedTicket(spot.tickets[0]);
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-[11px] font-bold text-[#173B67] cursor-pointer"
                      >
                        {isActive ? "Tampilkan Semua" : `Lihat Laporan (${spot.activeLiveCount})`}
                      </button>
                      {spot.pendingLiveCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setBulkModalSpot(spot);
                            setBulkTeamId(spot.recommendedTeamId || fieldTeams[0]?.id || "");
                            setBulkStatus("Dalam Penanganan");
                            setBulkNotePublic(
                              `Tim Dishub diterjunkan untuk penertiban terpadu di ${spot.corridor}.`
                            );
                            setBulkNoteInternal(
                              `Penanganan hotspot berulang di ${spot.corridor} (${spot.pendingLiveCount} laporan aktif).`
                            );
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#173B67] hover:bg-[#245A91] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Tindak Lanjut Lokasi
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Table */}
          <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#173B67]">Daftar Pengaduan Masuk</h2>
                <span className="text-xs text-slate-500">
                  {complaints.length} laporan aktif ditemukan
                </span>
              </div>

              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQ}
                    onChange={(e) => setSearchQ(e.target.value)}
                    placeholder="Cari no. laporan / pelapor / jalan..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter status pengaduan"
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
                >
                  <option value="all">Semua Status</option>
                  {ALL_COMPLAINT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#173B67] text-white text-xs font-bold cursor-pointer"
                >
                  Cari
                </button>
              </form>
            </div>

            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Memuat laporan...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#F4F6F8] text-[11px] font-bold text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-3">No. Laporan</th>
                      <th className="px-4 py-3">Pelapor</th>
                      <th className="px-4 py-3">Kategori &amp; Wilayah</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {pagedRows.map((row) => {
                      const isSelected = activeRow?.ticket_number === row.ticket_number;
                      return (
                        <tr
                          key={row.ticket_number}
                          onClick={() => setSelectedTicket(row.ticket_number)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? "bg-[#EAF3FB]/70" : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="px-4 py-3 font-extrabold text-[#173B67] whitespace-nowrap">
                            <div>{row.ticket_number}</div>
                            {row.is_overdue && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-[#C43D3D] font-bold">
                                <Clock className="w-3 h-3" /> SLA Lewat
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#263445]">
                              {row.reporter?.nama || "-"}
                            </div>
                            {row.privacy_level === "private" && (
                              <span className="text-[10px] text-amber-700 font-semibold">
                                Mode Privat
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#173B67]">
                              {row.category_name}
                            </div>
                            <div className="text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                              <span>{row.kecamatan}</span>
                              {row.location_source === "sherlok_gps" && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-blue-50 text-[#1A73E8] border border-blue-200 text-[10px] font-bold">
                                  <Radio className="w-2.5 h-2.5" />
                                  Sherlok GPS
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={row.status} />
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                            {row.status === "Selesai" && (
                              <Link
                                href={`/surat-bukti/${encodeURIComponent(row.ticket_number)}`}
                                target="_blank"
                                onClick={(e) => e.stopPropagation()}
                                title="Cetak Surat Bukti Penyelesaian (PDF)"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-[#21865B] border border-emerald-200 font-bold hover:bg-emerald-100"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>PDF</span>
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTicket(row.ticket_number);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#EAF3FB] text-[#173B67] font-bold hover:bg-blue-100 cursor-pointer"
                            >
                              {row.status === "Baru" || row.status === "Menunggu" ? "Periksa" : "Detail"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="px-4 py-3 border-t border-slate-200 bg-[#F4F6F8] flex items-center justify-between text-xs text-slate-600">
              <span>
                Halaman {page} dari {totalPages} ({complaints.length} laporan aktif)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 disabled:opacity-50 cursor-pointer"
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 disabled:opacity-50 cursor-pointer"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </div>

          {/* Right Detail & Action Panel */}
          <div className="xl:col-span-5">
            <AdminComplaintDetailPanel
              complaint={activeRow}
              fieldTeams={fieldTeams}
              onUpdated={loadComplaints}
              onFeedback={setActionFeedback}
            />
          </div>
        </div>
      </div>

      {/* Bulk Hotspot Follow-Up Modal */}
      {bulkModalSpot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleBulkHotspotAction}
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D98B16]">
                  Tindak Lanjut Lokasi Rawan Berulang
                </span>
                <h3 className="text-lg font-extrabold text-[#173B67]">
                  {bulkModalSpot.corridor} — Kec. {bulkModalSpot.kecamatan}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBulkModalSpot(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-[#EAF3FB] border border-blue-200 p-3 text-xs text-[#173B67]">
              Tindakan ini akan memperbarui <strong>{bulkModalSpot.pendingLiveCount} laporan aktif</strong>{" "}
              di ruas {bulkModalSpot.corridor} sekaligus dan mencatat setiap laporan ke Audit Log.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#173B67] mb-1">
                  Status Baru
                </label>
                <select
                  value={bulkStatus}
                  onChange={(e) => setBulkStatus(e.target.value as ComplaintStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option value="Dalam Penanganan">Dalam Penanganan</option>
                  <option value="Ditolak">Ditolak</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#173B67] mb-1">
                  Tugaskan Tim Lapangan
                </label>
                <select
                  value={bulkTeamId}
                  onChange={(e) => setBulkTeamId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                >
                  {fieldTeams
                    .filter((t) => t.active)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#173B67] mb-1">
                Tanggapan Publik (Tampil di Lacak Laporan Warga)
              </label>
              <textarea
                rows={2}
                required
                value={bulkNotePublic}
                onChange={(e) => setBulkNotePublic(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#173B67] mb-1">
                Catatan Internal Dishub
              </label>
              <textarea
                rows={2}
                value={bulkNoteInternal}
                onChange={(e) => setBulkNoteInternal(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/40"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBulkModalSpot(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {saving ? "Memproses..." : "Proses Lokasi Sekarang"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}

