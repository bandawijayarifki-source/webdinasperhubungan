import React from "react";
import { notFound } from "next/navigation";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { getCurrentAdmin, getCurrentCitizen } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { DishubLogo, LaporParkirLogo } from "@/components/BrandLogos";
import { FormalSuratPrintActions } from "@/components/FormalSuratPrintActions";

export const dynamic = "force-dynamic";

export default async function SuratBuktiPage({
  params,
}: {
  params: Promise<{ ticket: string }>;
}) {
  const { ticket } = await params;
  const cleanTicket = decodeURIComponent(ticket).trim().toUpperCase();
  const db = readDb();
  const complaint = db.complaints.find((c) => c.ticket_number.toUpperCase() === cleanTicket);

  if (!complaint) {
    return notFound();
  }

  const admin = await getCurrentAdmin();
  const citizen = await getCurrentCitizen();
  const isOwner = Boolean(citizen && citizen.id === complaint.user_id);
  const canSeePrivateDetail = Boolean(admin || isOwner);
  const reporter = canSeePrivateDetail
    ? db.users.find((u) => u.id === complaint.user_id)
    : null;

  const isCompleted = complaint.status === "Selesai";
  const seqDigits = complaint.ticket_number.replace(/\D/g, "").slice(-5) || "00001";
  const officialLetterNo = `551.2/${seqDigits}/DISHUB-BL/XII/2026`;

  const resolvedTimelineItem =
    complaint.timeline.slice().reverse().find((t) => t.status === "Selesai") ??
    complaint.timeline[complaint.timeline.length - 1];

  const evidencePhotos = complaint.media.filter((m) => m.kind === "evidence");
  const followupPhotos = complaint.media.filter((m) => m.kind === "followup");

  const formattedCreated = new Date(complaint.created_at).toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedUpdated = new Date(complaint.updated_at).toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedIncident = new Date(complaint.incident_time).toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const letterDate = new Date(complaint.updated_at).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const backHref = admin ? "/admin" : isOwner ? "/profil" : `/lacak?ticket=${complaint.ticket_number}`;
  const backLabel = admin
    ? "Kembali ke Dashboard Admin"
    : isOwner
      ? "Kembali ke Riwayat Saya"
      : "Kembali ke Pelacakan";

  return (
    <div className="min-h-screen bg-[#E9EEF4] py-6 px-3 sm:px-6">
      <FormalSuratPrintActions
        backHref={backHref}
        backLabel={backLabel}
        ticketNumber={complaint.ticket_number}
      />

      {/* A4 Official Letter Paper */}
      <article className="print-sheet max-w-[210mm] mx-auto bg-white text-[#1E293B] shadow-lg border border-slate-300 rounded-sm p-8 sm:p-12">
        {/* KOP SURAT RESMI */}
        <header className="border-b-[3px] border-double border-[#173B67] pb-4 mb-6">
          <div className="flex items-center justify-between gap-4">
            <div className="shrink-0">
              <DishubLogo size={54} />
            </div>

            <div className="text-center flex-1 px-2">
              <div className="text-xs sm:text-sm font-bold tracking-widest uppercase text-[#263445]">
                Pemerintah Kota Bandar Lampung
              </div>
              <div className="text-base sm:text-xl font-extrabold tracking-wide uppercase text-[#173B67]">
                Dinas Perhubungan
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                Komplek Pelayanan Dinas Perhubungan Kota Bandar Lampung, Jl. Zainal Abidin Pagar Alam
              </div>
              <div className="text-[11px] text-slate-600">
                Bandar Lampung • Email: dishub@bandarlampungkota.go.id • Portal: LAPORPARKIR BL
              </div>
            </div>

            <div className="shrink-0 hidden sm:block">
              <LaporParkirLogo size={46} compact />
            </div>
          </div>
        </header>

        {/* JUDUL SURAT & NOMOR BERKAS */}
        <section className="text-center mb-6 space-y-1">
          <h1 className="text-base sm:text-lg font-extrabold uppercase tracking-wide text-[#173B67] underline underline-offset-4">
            {isCompleted
              ? "Surat Bukti Penyelesaian Pengaduan Layanan Perhubungan"
              : "Berkas Ringkasan Penanganan Pengaduan Layanan Perhubungan"}
          </h1>
          <div className="text-xs sm:text-sm font-semibold text-slate-700">
            Nomor Berkas Surat: <span className="font-mono font-bold text-[#173B67]">{officialLetterNo}</span>
          </div>
        </section>

        {/* PARAGRAF PEMBUKA FORMAL */}
        <p className="text-xs sm:text-sm leading-relaxed text-justify mb-5">
          Berdasarkan sistem layanan pengaduan terpadu <strong>LAPORPARKIR BL</strong> Dinas
          Perhubungan Kota Bandar Lampung, dengan ini menerangkan bahwa laporan pengaduan masyarakat
          dengan rincian nomor kasus dan keterangan penanganan di bawah ini telah tercatat dan{" "}
          {isCompleted
            ? "telah selesai ditindaklanjuti serta divalidasi oleh petugas berwenang:"
            : `berada pada status penanganan "${complaint.status}":`}
        </p>

        {/* TABEL DATA KASUS UTAMA */}
        <section className="mb-6">
          <table className="w-full border-collapse border border-slate-400 text-xs sm:text-[13px]">
            <tbody>
              <tr>
                <td className="border border-slate-300 bg-[#F4F6F8] px-3 py-2 font-bold text-[#173B67] w-48">
                  Nomor Kasus / Laporan
                </td>
                <td className="border border-slate-300 px-3 py-2 font-mono font-extrabold text-[#173B67]">
                  {complaint.ticket_number}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 bg-[#F4F6F8] px-3 py-2 font-bold text-[#173B67]">
                  Status Penanganan
                </td>
                <td className="border border-slate-300 px-3 py-2 font-bold">
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      isCompleted ? "text-[#21865B]" : "text-[#173B67]"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {complaint.status.toUpperCase()}
                    {isCompleted ? " (TERVALIDASI)" : ""}
                  </span>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 bg-[#F4F6F8] px-3 py-2 font-bold text-[#173B67]">
                  Kategori Pengaduan
                </td>
                <td className="border border-slate-300 px-3 py-2 font-semibold">
                  {complaint.category_name}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 bg-[#F4F6F8] px-3 py-2 font-bold text-[#173B67]">
                  Identitas Pelapor
                </td>
                <td className="border border-slate-300 px-3 py-2">
                  {canSeePrivateDetail && reporter ? (
                    <span>
                      <strong>{reporter.nama}</strong> ({reporter.no_hp})
                      {complaint.privacy_level === "private" && " — [Mode Laporan Privat]"}
                    </span>
                  ) : (
                    <span className="italic text-slate-600">
                      Dirahasiakan untuk perlindungan privasi pelapor (UU PDP)
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 bg-[#F4F6F8] px-3 py-2 font-bold text-[#173B67]">
                  Lokasi Kejadian
                </td>
                <td className="border border-slate-300 px-3 py-2">
                  Kecamatan <strong>{complaint.kecamatan}</strong>, Kota Bandar Lampung —{" "}
                  {canSeePrivateDetail || complaint.privacy_level === "public"
                    ? complaint.address
                    : complaint.road_corridor}
                  {canSeePrivateDetail && (
                    <span className="block text-[11px] font-mono text-slate-500 mt-0.5">
                      Koordinat: {complaint.latitude}, {complaint.longitude}
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 bg-[#F4F6F8] px-3 py-2 font-bold text-[#173B67]">
                  Waktu Kejadian
                </td>
                <td className="border border-slate-300 px-3 py-2">{formattedIncident} WIB</td>
              </tr>
              <tr>
                <td className="border border-slate-300 bg-[#F4F6F8] px-3 py-2 font-bold text-[#173B67]">
                  Tanggal Laporan Masuk
                </td>
                <td className="border border-slate-300 px-3 py-2">{formattedCreated} WIB</td>
              </tr>
              <tr>
                <td className="border border-slate-300 bg-[#F4F6F8] px-3 py-2 font-bold text-[#173B67]">
                  Tanggal Pembaruan Akhir
                </td>
                <td className="border border-slate-300 px-3 py-2">{formattedUpdated} WIB</td>
              </tr>
              <tr>
                <td className="border border-slate-300 bg-[#F4F6F8] px-3 py-2 font-bold text-[#173B67]">
                  Tim Lapangan Pelaksana
                </td>
                <td className="border border-slate-300 px-3 py-2 font-semibold">
                  {complaint.assignment?.field_team_name || "Bidang Pengendalian & Operasional Dishub"}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* URAIAN KASUS & KETERANGAN PENYELESAIAN */}
        <section className="space-y-4 mb-6">
          <div className="border border-slate-300 rounded-sm p-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#173B67] mb-1.5">
              I. Uraian / Keterangan Laporan Kasus
            </h2>
            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-800">
              {!canSeePrivateDetail && complaint.privacy_level === "private"
                ? `Laporan pengaduan kategori ${complaint.category_name} di wilayah Kecamatan ${complaint.kecamatan} (uraian rinci disamarkan pada berkas publik sesuai opsi Laporan Privat).`
                : complaint.description}
            </p>
          </div>

          <div className="border border-slate-300 rounded-sm p-4 bg-[#F8FAFC]">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#173B67] mb-1.5">
              II. Keterangan Hasil Tindak Lanjut &amp; Penyelesaian Dishub
            </h2>
            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-800 font-medium">
              {resolvedTimelineItem?.note_public ||
                "Laporan telah ditindaklanjuti sesuai prosedur Dinas Perhubungan Kota Bandar Lampung."}
            </p>
            {admin && resolvedTimelineItem?.note_internal && (
              <p className="mt-2 pt-2 border-t border-slate-200 text-[11px] text-slate-600">
                <strong>Catatan Internal Verifikator:</strong> {resolvedTimelineItem.note_internal}
              </p>
            )}
          </div>
        </section>

        {/* RIWAYAT TAHAPAN PENANGANAN */}
        <section className="mb-6">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#173B67] mb-2">
            III. Riwayat Tahapan Penanganan Kasus
          </h2>
          <table className="w-full border-collapse border border-slate-300 text-[11px] sm:text-xs">
            <thead>
              <tr className="bg-[#173B67] text-white">
                <th className="border border-slate-300 px-2.5 py-1.5 text-left w-36">Waktu</th>
                <th className="border border-slate-300 px-2.5 py-1.5 text-left w-28">Status</th>
                <th className="border border-slate-300 px-2.5 py-1.5 text-left">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {complaint.timeline.map((item) => (
                <tr key={item.id}>
                  <td className="border border-slate-300 px-2.5 py-1.5 whitespace-nowrap">
                    {new Date(item.created_at).toLocaleString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="border border-slate-300 px-2.5 py-1.5 font-bold text-[#173B67]">
                    {item.status}
                  </td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{item.note_public}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* LAMPIRAN BUKTI FOTO */}
        {(evidencePhotos.length > 0 || followupPhotos.length > 0) && (
          <section className="mb-8">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#173B67] mb-2">
              IV. Lampiran Dokumentasi Kasus &amp; Bukti Penyelesaian
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {evidencePhotos[0] && (canSeePrivateDetail || complaint.privacy_level === "public") && (
                <div className="border border-slate-300 p-2 rounded-sm">
                  <img
                    src={evidencePhotos[0].data_url}
                    alt="Foto Kondisi Awal Laporan"
                    className="w-full h-36 object-cover bg-slate-50"
                  />
                  <div className="text-[11px] font-semibold text-center text-slate-700 mt-1.5">
                    Dokumentasi Awal Pelapor
                  </div>
                </div>
              )}
              {followupPhotos[0] && (
                <div className="border border-emerald-400 p-2 rounded-sm bg-emerald-50/30">
                  <img
                    src={followupPhotos[0].data_url}
                    alt="Bukti Penyelesaian Lapangan Dishub"
                    className="w-full h-36 object-cover bg-slate-50"
                  />
                  <div className="text-[11px] font-bold text-center text-[#21865B] mt-1.5">
                    Bukti Tindak Lanjut &amp; Penyelesaian Dishub
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* BLOK PENGESAHAN / TANDA TANGAN FORMAL */}
        <footer className="pt-4 border-t border-slate-300 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
          <div className="border border-blue-200 bg-[#EAF3FB]/60 rounded-md p-3 max-w-xs text-[11px] text-[#173B67]">
            <div className="flex items-center gap-1.5 font-bold mb-1">
              <ShieldCheck className="w-4 h-4 text-[#21865B]" />
              <span>Verifikasi Elektronik Resmi</span>
            </div>
            <div>Dokumen ini diterbitkan secara sah melalui portal LAPORPARKIR BL.</div>
            <div className="font-mono font-bold mt-1">
              ID Kasus: {complaint.ticket_number}
            </div>
          </div>

          <div className="text-xs text-center min-w-[230px] ml-auto">
            <div>Bandar Lampung, {letterDate}</div>
            <div className="font-bold text-[#173B67] mt-0.5">
              Dinas Perhubungan Kota Bandar Lampung
            </div>
            <div className="text-[11px] text-slate-600">
              a.n. Kepala Dinas — Bidang Pengendalian &amp; Operasional
            </div>
            <div className="h-14 flex items-center justify-center">
              <span className="px-3 py-1 rounded border border-dashed border-[#245A91] text-[10px] font-bold text-[#245A91] uppercase tracking-wider">
                Ditandatangani Elektronik • Super Admin Dishub
              </span>
            </div>
            <div className="font-bold underline text-[#173B67]">
              Super Admin Dishub Bandar Lampung
            </div>
            <div className="text-[10px] text-slate-500">Portal Resmi LAPORPARKIR BL</div>
          </div>
        </footer>
      </article>
    </div>
  );
}

