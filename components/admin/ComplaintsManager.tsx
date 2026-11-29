"use client";

import { useState } from "react";
import {
  EyeOff,
  FileCheck2,
  FileSpreadsheet,
  Printer,
  Ticket,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select, Textarea } from "@/components/ui/Field";
import {
  formatTanggalIndo,
  formatTanggalSingkat,
  getComplaintStatusLabel,
  getUrgencyLabel,
} from "@/lib/utils";
import type {
  Complaint,
  ComplaintStatus,
  ComplaintUrgency,
  UserRole,
} from "@/types/database.types";

interface ComplaintsManagerProps {
  initialComplaints: Complaint[];
  actorRole?: UserRole;
  actorName?: string;
}

const URGENCY_CSV_LABEL: Record<ComplaintUrgency, string> = {
  low: "Low",
  medium: "Medium",
  emergency: "Emergency",
};

const STATUS_CSV_LABEL: Record<ComplaintStatus, string> = {
  open: "Open",
  investigating: "Investigating",
  resolved: "Resolved",
  closed: "Closed",
};

function sanitizeCsvFormulaInjection(raw: string): string {
  // Cegah CSV formula injection (=, +, -, @, tab, cr) ketika dibuka di Excel
  if (/^[=+\-@\t\r]/.test(raw)) {
    return `'${raw}`;
  }
  return raw;
}

function escapeCsvCell(value: string | null | undefined): string {
  const safeText = sanitizeCsvFormulaInjection(String(value ?? ""));
  if (/[",\r\n]/.test(safeText)) {
    return `"${safeText.replace(/"/g, '""')}"`;
  }
  return safeText;
}

export function ComplaintsManager({
  initialComplaints,
  actorRole = "staff",
  actorName = "Super Admin Redaksi",
}: ComplaintsManagerProps) {
  const isSuperAdmin = actorRole === "admin";
  const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints);
  const [urgencyFilter, setUrgencyFilter] = useState<
    "all" | ComplaintUrgency
  >("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initialComplaints.map((c) => [c.id, c.investigation_notes ?? ""])
    )
  );
  const [statusDraft, setStatusDraft] = useState<
    Record<string, ComplaintStatus>
  >(() =>
    Object.fromEntries(initialComplaints.map((c) => [c.id, c.status]))
  );
  const [message, setMessage] = useState<string | null>(null);

  const visible =
    urgencyFilter === "all"
      ? complaints
      : complaints.filter((c) => c.urgency === urgencyFilter);

  const emergencyCount = visible.filter((c) => c.urgency === "emergency").length;
  const investigatingCount = visible.filter(
    (c) => c.status === "investigating"
  ).length;
  const resolvedCount = visible.filter(
    (c) => c.status === "resolved" || c.status === "closed"
  ).length;

  const handleSave = async (id: string) => {
    setSavingId(id);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/complaints", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status: statusDraft[id],
          investigation_notes: notesDraft[id],
        }),
      });
      const payload = (await res.json()) as { complaint?: Complaint };
      if (res.ok && payload.complaint) {
        setComplaints((prev) =>
          prev.map((c) => (c.id === id ? payload.complaint! : c))
        );
        setMessage(`Tiket ${payload.complaint.ticket_number} diperbarui.`);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleExportCsv = () => {
    if (!isSuperAdmin) return;
    const headers = [
      "Ticket",
      "Tanggal Masuk",
      "Kategori",
      "Urgensi",
      "Status",
      "Nama Pelapor",
      "Kontak",
      "Ringkasan Pengaduan",
      "Catatan Investigasi",
    ];

    const rows = visible.map((cmp) => [
      escapeCsvCell(cmp.ticket_number),
      escapeCsvCell(formatTanggalIndo(cmp.created_at)),
      escapeCsvCell(cmp.category),
      escapeCsvCell(URGENCY_CSV_LABEL[cmp.urgency] ?? cmp.urgency),
      escapeCsvCell(STATUS_CSV_LABEL[cmp.status] ?? cmp.status),
      escapeCsvCell(
        cmp.is_anonymous ? "Anonim" : cmp.reporter_name || "Tidak dicantumkan"
      ),
      escapeCsvCell(
        cmp.is_anonymous ? "-" : cmp.reporter_contact || "-"
      ),
      escapeCsvCell(cmp.description.replace(/\s+/g, " ").trim()),
      escapeCsvCell((cmp.investigation_notes ?? "").replace(/\s+/g, " ").trim()),
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.map(escapeCsvCell).join(","), ...rows.map((r) => r.join(","))].join(
        "\r\n"
      );

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const todayIso = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `rekap-pengaduan-musijurnal-${urgencyFilter}-${todayIso}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(
      `Rekap ${visible.length} tiket pengaduan berhasil diekspor ke CSV.`
    );
  };

  const handlePrintLpj = () => {
    if (!isSuperAdmin) return;
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Bilah Filter & Aksi Ekspor (Tersembunyi saat Print) */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { value: "all", label: "Semua Urgensi" },
              { value: "emergency", label: "Darurat" },
              { value: "medium", label: "Sedang" },
              { value: "low", label: "Rendah" },
            ] as const
          ).map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setUrgencyFilter(f.value)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold sm:text-sm ${
                urgencyFilter === f.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-ink hover:bg-surface-muted"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {isSuperAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-600/35 bg-emerald-600/10 px-3.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-600 hover:text-white dark:text-emerald-300 sm:text-sm"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>Ekspor Rekap Laporan (.CSV)</span>
            </button>
            <button
              type="button"
              onClick={handlePrintLpj}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-primary/35 bg-primary-soft px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground sm:text-sm"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak / Print PDF (LPJ)</span>
            </button>
          </div>
        )}
      </div>

      {message && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-300 print:hidden"
        >
          {message}
        </div>
      )}

      {/* Tampilan Interaktif Layar (Tersembunyi saat Print) */}
      <div className="print:hidden">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-ink-muted">
            Tidak ada tiket pengaduan untuk filter ini.
          </div>
        ) : (
          <div className="space-y-4">
            {visible.map((cmp) => (
              <article
                key={cmp.id}
                className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-primary">
                        <Ticket className="h-4 w-4" />
                        {cmp.ticket_number}
                      </span>
                      <Badge
                        variant={
                          cmp.urgency === "emergency"
                            ? "danger"
                            : cmp.urgency === "medium"
                            ? "warning"
                            : "neutral"
                        }
                      >
                        {getUrgencyLabel(cmp.urgency)}
                      </Badge>
                      <Badge variant="neutral">{cmp.category}</Badge>
                      <Badge
                        variant={
                          cmp.status === "resolved"
                            ? "success"
                            : cmp.status === "investigating"
                            ? "warning"
                            : "primary"
                        }
                      >
                        {getComplaintStatusLabel(cmp.status)}
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-muted">
                      Masuk pada {formatTanggalIndo(cmp.created_at)}
                    </p>
                  </div>

                  {/* Identitas Pelapor */}
                  <div className="rounded-xl border border-border bg-surface-muted/70 px-3.5 py-2 text-xs">
                    {cmp.is_anonymous ? (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                        <EyeOff className="h-3.5 w-3.5 text-primary" />
                        Pelapor Anonim — Identitas Dilindungi
                      </span>
                    ) : (
                      <div className="space-y-0.5">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                          <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                          {cmp.reporter_name}
                        </span>
                        <p className="text-ink-muted">{cmp.reporter_contact}</p>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-ink">
                  {cmp.description}
                </p>

                {cmp.proof_path && (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-xs text-ink">
                    <FileCheck2 className="h-4 w-4 text-primary" />
                    <span>Lampiran bukti privat: {cmp.proof_path}</span>
                  </div>
                )}

                <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-[200px_minmax(0,1fr)_auto] sm:items-end">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-ink">
                      Status Penanganan
                    </label>
                    <Select
                      value={statusDraft[cmp.id] ?? cmp.status}
                      onChange={(e) =>
                        setStatusDraft((prev) => ({
                          ...prev,
                          [cmp.id]: e.target.value as ComplaintStatus,
                        }))
                      }
                    >
                      <option value="open">Laporan Masuk</option>
                      <option value="investigating">Dalam Penanganan</option>
                      <option value="resolved">Selesai</option>
                      <option value="closed">Ditutup</option>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-ink">
                      Catatan Investigasi Internal
                    </label>
                    <Textarea
                      rows={2}
                      placeholder="Catat langkah advokasi atau tindak lanjut..."
                      value={notesDraft[cmp.id] ?? ""}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({
                          ...prev,
                          [cmp.id]: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <Button
                    type="button"
                    disabled={savingId === cmp.id}
                    onClick={() => handleSave(cmp.id)}
                  >
                    {savingId === cmp.id ? "Menyimpan..." : "Simpan Tindak Lanjut"}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Mode Print / Cetak PDF LPJ Resmi (Hanya muncul di @media print) */}
      <section className="hidden space-y-5 text-slate-900 print:block">
        {/* Kop Resmi Musi Jurnal KEMASS Mesir */}
        <header className="flex items-center justify-between border-b-4 border-double border-slate-900 pb-3">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-icon.svg"
              alt="Logo Musi Jurnal"
              width={48}
              height={48}
              className="h-12 w-12 object-contain"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-rose-900">
                Keluarga Mahasiswa Sumatera Selatan Mesir
              </p>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                MUSI JURNAL — DIVISI JURNALISTIK &amp; ADVOKASI WARGA
              </h1>
              <p className="text-[11px] text-slate-600">
                Sekretariat: Wisma KEMASS Mesir, Hay Asyir, Nasr City, Kairo •
                Email: redaksi@musijurnal.org
              </p>
            </div>
          </div>
          <div className="text-right text-[11px]">
            <p className="font-bold uppercase text-rose-900">Dokumen Rahasia</p>
            <p>Kode LPJ: MJ-ADU-REKAP</p>
          </div>
        </header>

        {/* Judul & Ringkasan LPJ */}
        <div className="space-y-3">
          <div className="text-center">
            <h2 className="text-base font-bold uppercase underline underline-offset-4">
              Laporan Rekapitulasi Pengaduan Masalah Warga (LPJ)
            </h2>
            <p className="mt-1 text-xs text-slate-700">
              Dicetak pada {formatTanggalIndo(new Date().toISOString())} • Filter
              Urgensi:{" "}
              <strong>
                {urgencyFilter === "all"
                  ? "Semua Urgensi"
                  : getUrgencyLabel(urgencyFilter)}
              </strong>{" "}
              • Penanggung Jawab: <strong>{actorName}</strong>
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="rounded border border-slate-300 bg-slate-50 p-2">
              <p className="text-[10px] uppercase text-slate-600">Total Tiket</p>
              <p className="text-base font-bold text-slate-900">
                {visible.length}
              </p>
            </div>
            <div className="rounded border border-slate-300 bg-slate-50 p-2">
              <p className="text-[10px] uppercase text-slate-600">
                Urgensi Darurat
              </p>
              <p className="text-base font-bold text-rose-800">
                {emergencyCount}
              </p>
            </div>
            <div className="rounded border border-slate-300 bg-slate-50 p-2">
              <p className="text-[10px] uppercase text-slate-600">
                Dalam Penanganan
              </p>
              <p className="text-base font-bold text-amber-800">
                {investigatingCount}
              </p>
            </div>
            <div className="rounded border border-slate-300 bg-slate-50 p-2">
              <p className="text-[10px] uppercase text-slate-600">
                Selesai / Ditutup
              </p>
              <p className="text-base font-bold text-emerald-800">
                {resolvedCount}
              </p>
            </div>
          </div>
        </div>

        {/* Tabel LPJ */}
        <table className="lpj-table">
          <thead>
            <tr className="bg-slate-100">
              <th className="w-[16%]">Ticket</th>
              <th className="w-[12%]">Tanggal</th>
              <th className="w-[13%]">Kategori</th>
              <th className="w-[9%]">Urgensi</th>
              <th className="w-[11%]">Status</th>
              <th className="w-[15%]">Pelapor &amp; Kontak</th>
              <th className="w-[24%]">Ringkasan &amp; Tindak Lanjut</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((cmp) => (
              <tr key={`print-${cmp.id}`}>
                <td className="font-mono font-bold text-slate-900">
                  {cmp.ticket_number}
                </td>
                <td>{formatTanggalSingkat(cmp.created_at)}</td>
                <td>{cmp.category}</td>
                <td>{URGENCY_CSV_LABEL[cmp.urgency]}</td>
                <td>{STATUS_CSV_LABEL[cmp.status]}</td>
                <td>
                  {cmp.is_anonymous ? (
                    <span className="font-semibold">Anonim</span>
                  ) : (
                    <div>
                      <p className="font-semibold">
                        {cmp.reporter_name || "-"}
                      </p>
                      <p className="text-[10px] text-slate-600">
                        {cmp.reporter_contact || "-"}
                      </p>
                    </div>
                  )}
                </td>
                <td>
                  <p className="leading-snug">{cmp.description}</p>
                  {cmp.investigation_notes && (
                    <p className="mt-1 border-t border-slate-200 pt-1 text-[10px] text-slate-700">
                      <strong>Catatan:</strong> {cmp.investigation_notes}
                    </p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Tanda Tangan LPJ */}
        <div className="flex justify-end pt-6">
          <div className="w-64 text-center text-xs">
            <p>Kairo, {formatTanggalIndo(new Date().toISOString())}</p>
            <p className="mt-1 font-semibold">
              Penanggung Jawab Redaksi &amp; Advokasi KEMASS Mesir
            </p>
            <div className="h-14" />
            <p className="font-bold underline underline-offset-2">
              {actorName}
            </p>
            <p className="text-[11px] text-slate-600">Super Admin Musi Jurnal</p>
          </div>
        </div>
      </section>
    </div>
  );
}
