"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Filter,
  Flame,
  MapPin,
  Radio,
} from "lucide-react";
import {
  AdminComplaintDetailData,
  AdminComplaintDetailPanel,
} from "@/components/AdminComplaintDetailPanel";
import { AdminShell } from "@/components/AdminShell";
import { AdminMapPin, BandarLampungMap } from "@/components/BandarLampungMap";
import { ALL_COMPLAINT_STATUSES } from "@/lib/constants";
import { HotspotLocation } from "@/lib/store";
import { FieldTeam } from "@/lib/types";

export default function AdminPetaPage() {
  const [complaints, setComplaints] = useState<AdminComplaintDetailData[]>([]);
  const [hotspots, setHotspots] = useState<HotspotLocation[]>([]);
  const [fieldTeams, setFieldTeams] = useState<FieldTeam[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [corridorFilter, setCorridorFilter] = useState("all");
  const [onlySherlok, setOnlySherlok] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadMapData = async (preferredTicket?: string | null) => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (corridorFilter !== "all") params.set("corridor", corridorFilter);
    const res = await fetch(`/api/admin/complaints?${params.toString()}`);
    if (!res.ok) return;
    const data = await res.json();
    const list: AdminComplaintDetailData[] = data.complaints || [];
    setComplaints(list);
    setHotspots(data.hotspots || []);
    setFieldTeams(data.fieldTeams || []);
    const target = preferredTicket || selectedTicket;
    if (target && list.some((c) => c.ticket_number === target)) {
      setSelectedTicket(target);
    } else if (list[0]) {
      setSelectedTicket(list[0].ticket_number);
    }
  };

  useEffect(() => {
    const ticketFromQuery =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("ticket")
        : null;
    loadMapData(ticketFromQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, corridorFilter]);

  const sherlokCount = complaints.filter((c) => c.location_source === "sherlok_gps").length;
  const visibleComplaints = onlySherlok
    ? complaints.filter((c) => c.location_source === "sherlok_gps")
    : complaints;

  const active =
    visibleComplaints.find((c) => c.ticket_number === selectedTicket) ??
    visibleComplaints[0] ??
    null;

  const pins: AdminMapPin[] = visibleComplaints.map((c) => ({
    ticket_number: c.ticket_number,
    category_name: c.category_name,
    kecamatan: c.kecamatan,
    address: c.address,
    status: c.status,
    latitude: c.latitude,
    longitude: c.longitude,
    is_overdue: c.is_overdue,
    location_source: c.location_source,
    location_accuracy_m: c.location_accuracy_m,
    location_shared_at: c.location_shared_at,
  }));

  return (
    <AdminShell
      title="Peta Laporan & Titik Rawan (Dishub)"
      subtitle="Pemetaan koordinat presisi laporan warga, lokasi sering terjadi pengaduan, dan tindak lanjut langsung."
    >
      <div className="space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <MapPin className="w-4 h-4 text-[#245A91]" />
            <span>
              Menampilkan <strong>{pins.length}</strong> titik laporan
              {corridorFilter !== "all" ? ` pada ${corridorFilter}` : " di seluruh Bandar Lampung"}.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlySherlok((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                onlySherlok
                  ? "bg-[#1A73E8] border-[#1A73E8] text-white"
                  : "bg-[#EAF3FB] border-blue-200 text-[#173B67] hover:bg-blue-100"
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Sherlok GPS ({sherlokCount})</span>
            </button>
            <Filter className="w-4 h-4 text-slate-500" />
            <select
              value={corridorFilter}
              onChange={(e) => setCorridorFilter(e.target.value)}
              aria-label="Filter lokasi rawan"
              className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-[#173B67] bg-white"
            >
              <option value="all">Semua Lokasi / Ruas Jalan</option>
              {hotspots.map((h) => (
                <option key={h.id} value={h.corridor}>
                  {h.corridor} ({h.activeLiveCount} aktif)
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status"
              className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-[#173B67] bg-white"
            >
              <option value="all">Semua Status</option>
              {ALL_COMPLAINT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {feedback && (
          <div
            className={`rounded-xl px-4 py-3 text-xs sm:text-sm border flex items-center gap-2 ${
              feedback.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-[#C43D3D]"
            }`}
          >
            {feedback.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 text-[#21865B] shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <BandarLampungMap
                mode="admin"
                adminPins={pins}
                selectedTicket={active?.ticket_number ?? null}
                onSelectPin={(ticket) => setSelectedTicket(ticket)}
              />
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#1A73E8]" /> Sherlok GPS Langsung
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#D98B16]" /> Menunggu / Proses
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#21865B]" /> Selesai
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#C43D3D]" /> Ditolak / Melewati SLA
                </span>
              </div>
            </div>

            {/* Hotspot Ranking List */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#173B67] flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#D98B16]" />
                Lokasi yang Sering Terjadi Pengaduan
              </h2>
              <div className="divide-y divide-slate-100 text-xs">
                {hotspots.slice(0, 6).map((h) => (
                  <div
                    key={h.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-[#173B67]">
                        {h.corridor} — Kec. {h.kecamatan}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Dominan: {h.dominantCategory} • {h.totalFrequency}x kejadian total
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 font-bold">
                        {h.pendingLiveCount} perlu tindak lanjut
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCorridorFilter(corridorFilter === h.corridor ? "all" : h.corridor)
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#EAF3FB] text-[#173B67] font-bold hover:bg-blue-100 cursor-pointer"
                      >
                        {corridorFilter === h.corridor ? "Reset" : "Fokus Lokasi"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="xl:col-span-5">
            <AdminComplaintDetailPanel
              complaint={active}
              fieldTeams={fieldTeams}
              hideEmbeddedMap
              onUpdated={() => loadMapData(active?.ticket_number)}
              onFeedback={setFeedback}
            />
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
