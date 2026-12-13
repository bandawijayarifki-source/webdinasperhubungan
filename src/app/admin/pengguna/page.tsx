"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Plus, ShieldAlert, ShieldCheck, Users } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { AdminUser, CitizenUser, HelpTicket } from "@/lib/types";

interface AdminCitizenRow extends CitizenUser {
  complaint_count: number;
}

interface AdminAccountRow extends AdminUser {
  active: boolean;
  created_at: string;
}

export default function AdminPenggunaPage() {
  const [users, setUsers] = useState<AdminCitizenRow[]>([]);
  const [admins, setAdmins] = useState<AdminAccountRow[]>([]);
  const [helpTickets, setHelpTickets] = useState<HelpTicket[]>([]);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [showAdminForm, setShowAdminForm] = useState(false);
  const [adminNama, setAdminNama] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminRole, setAdminRole] = useState("Admin Operasional Dishub");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminTotp, setAdminTotp] = useState("");
  const [savingAdmin, setSavingAdmin] = useState(false);

  const loadUsers = async () => {
    const res = await fetch("/api/admin/master");
    if (!res.ok) return;
    const data = await res.json();
    setUsers(data.users || []);
    setAdmins(data.admins || []);
    setHelpTickets(data.help_tickets || []);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const toggleSuspend = async (u: AdminCitizenRow) => {
    const nextStatus = u.status_verifikasi === "suspended" ? "verified" : "suspended";
    const res = await fetch("/api/admin/master", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "user",
        id: u.id,
        updates: { status_verifikasi: nextStatus },
      }),
    });
    if (res.ok) {
      setFeedback({
        type: "ok",
        text: `Status akun "${u.nama || u.no_hp}" diubah menjadi ${nextStatus}.`,
      });
      await loadUsers();
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAdmin(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/master", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "admin",
          payload: {
            nama: adminNama,
            email: adminEmail,
            role_label: adminRole,
            password: adminPassword,
            totp_code: adminTotp,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Gagal menambah akun admin." });
      } else {
        setFeedback({
          type: "ok",
          text: `Akun admin "${data.item.nama}" (${data.item.email}) berhasil ditambahkan dan siap digunakan di portal login.`,
        });
        setShowAdminForm(false);
        setAdminNama("");
        setAdminEmail("");
        setAdminPassword("");
        setAdminTotp("");
        await loadUsers();
      }
    } catch {
      setFeedback({ type: "err", text: "Gagal menghubungi server." });
    } finally {
      setSavingAdmin(false);
    }
  };

  const toggleAdminActive = async (a: AdminAccountRow) => {
    setFeedback(null);
    const res = await fetch("/api/admin/master", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "admin",
        id: a.id,
        updates: { active: !a.active },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Gagal mengubah status admin." });
    } else {
      setFeedback({
        type: "ok",
        text: `Status admin "${a.nama}" diubah menjadi ${!a.active ? "Aktif" : "Nonaktif"}.`,
      });
      await loadUsers();
    }
  };

  return (
    <AdminShell
      title="Data Masyarakat & Akun Admin"
      subtitle="Pengelolaan akun admin Dishub, akun pelapor terverifikasi, dan pesan pusat bantuan warga."
    >
      <div className="space-y-6">
        {feedback && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${
              feedback.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-[#C43D3D]"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Admin Dishub Accounts Section */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#173B67] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#245A91]" />
                Akun Admin Dishub ({admins.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Semua akun admin dapat masuk melalui halaman Login terpadu.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAdminForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#173B67] hover:bg-[#245A91] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{showAdminForm ? "Tutup Form" : "Tambah Akun Admin"}</span>
            </button>
          </div>

          {showAdminForm && (
            <form
              onSubmit={handleAddAdmin}
              className="p-5 sm:p-6 bg-[#F4F6F8] border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-[11px] font-bold text-[#173B67] mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={adminNama}
                  onChange={(e) => setAdminNama(e.target.value)}
                  placeholder="Contoh: Admin Parkir 2"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#173B67] mb-1">
                  Email Login *
                </label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin2@dishub.bandarlampungkota.go.id"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#173B67] mb-1">
                  Jabatan / Bidang
                </label>
                <input
                  type="text"
                  required
                  value={adminRole}
                  onChange={(e) => setAdminRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#173B67] mb-1">
                  Kata Sandi (min. 8) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                />
              </div>
              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <label className="block text-[11px] font-bold text-[#173B67] mb-1">
                    Kode 2FA (6 digit) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    inputMode="numeric"
                    value={adminTotp}
                    onChange={(e) => setAdminTotp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingAdmin}
                  className="px-4 py-2 rounded-xl bg-[#21865B] hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {savingAdmin ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F4F6F8] text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Nama Admin</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Bidang / Jabatan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admins.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 font-bold text-[#173B67]">{a.nama}</td>
                    <td className="px-4 py-3 text-slate-700">{a.email}</td>
                    <td className="px-4 py-3 text-slate-600">{a.role_label}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold ${
                          a.active
                            ? "bg-emerald-50 text-[#21865B]"
                            : "bg-red-50 text-[#C43D3D]"
                        }`}
                      >
                        {a.active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleAdminActive(a)}
                        className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                          a.active
                            ? "bg-red-50 text-[#C43D3D] hover:bg-red-100"
                            : "bg-emerald-50 text-[#21865B] hover:bg-emerald-100"
                        }`}
                      >
                        {a.active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Citizen Users Section */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200">
            <h2 className="text-base font-bold text-[#173B67] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#245A91]" />
              Akun Masyarakat Terdaftar ({users.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F4F6F8] text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Nama Pelapor</th>
                  <th className="px-4 py-3">No. HP / Metode</th>
                  <th className="px-4 py-3">Domisili</th>
                  <th className="px-4 py-3">Jumlah Laporan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Moderasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-bold text-[#173B67]">
                      {u.nama || "(Belum dilengkapi)"}
                    </td>
                    <td className="px-4 py-3">
                      <div>{u.no_hp || u.email}</div>
                      <span className="text-[10px] uppercase text-slate-500">
                        {u.identity_provider}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      Kec. {u.kecamatan || "-"} — {u.alamat || "-"}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#245A91]">{u.complaint_count}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold ${
                          u.status_verifikasi === "verified"
                            ? "bg-emerald-50 text-[#21865B]"
                            : u.status_verifikasi === "suspended"
                              ? "bg-red-50 text-[#C43D3D]"
                              : "bg-amber-50 text-[#D98B16]"
                        }`}
                      >
                        {u.status_verifikasi}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSuspend(u)}
                        className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                          u.status_verifikasi === "suspended"
                            ? "bg-emerald-50 text-[#21865B] hover:bg-emerald-100"
                            : "bg-red-50 text-[#C43D3D] hover:bg-red-100"
                        }`}
                      >
                        {u.status_verifikasi === "suspended" ? "Aktifkan" : "Tangguhkan"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-bold text-[#173B67] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#D98B16]" />
            Pesan Masuk Pusat Bantuan ({helpTickets.length})
          </h2>
          {helpTickets.length === 0 ? (
            <p className="text-xs text-slate-500">
              Belum ada pesan bantuan masuk dari halaman Pusat Bantuan &amp; Email.
            </p>
          ) : (
            <div className="space-y-2.5">
              {helpTickets.map((h) => (
                <div key={h.id} className="rounded-xl bg-[#F4F6F8] border border-slate-200 p-3.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-[#173B67]">
                    <span>
                      {h.reference_code} — {h.name} ({h.contact})
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#EAF3FB] text-[#245A91]">
                      {h.topic}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-1">{h.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
