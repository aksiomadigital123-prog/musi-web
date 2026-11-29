"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  EyeOff,
  FileUp,
  Lock,
  ShieldAlert,
  Ticket,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import type { ComplaintUrgency } from "@/types/database.types";

const COMPLAINT_CATEGORIES = [
  "Akademik & Al-Azhar",
  "Keimigrasian & Visa",
  "Kesehatan & Darurat",
  "Hunian & Asrama",
  "Keuangan & Beasiswa",
  "Sosial & Keamanan",
];

export function ComplaintForm() {
  const [category, setCategory] = useState(COMPLAINT_CATEGORIES[0]);
  const [urgency, setUrgency] = useState<ComplaintUrgency>("medium");
  const [description, setDescription] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [reporterName, setReporterName] = useState("");
  const [reporterContact, setReporterContact] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    ticket_number: string;
    category: string;
    urgency: ComplaintUrgency;
    is_anonymous: boolean;
  } | null>(null);
  const [copiedTicket, setCopiedTicket] = useState(false);

  const handleProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (!selected) {
      setProofFile(null);
      return;
    }
    if (!/\.(jpg|jpeg|png|webp|pdf)$/i.test(selected.name)) {
      setError("Bukti lampiran harus berformat gambar (JPG/PNG/WebP) atau PDF.");
      e.target.value = "";
      setProofFile(null);
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError("Ukuran bukti lampiran maksimal 10 MB.");
      e.target.value = "";
      setProofFile(null);
      return;
    }
    setError(null);
    setProofFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (description.trim().length < 15) {
      setError("Mohon jelaskan kronologi aduan minimal 15 karakter agar tim dapat menindaklanjuti.");
      return;
    }

    if (!isAnonymous && (!reporterName.trim() || !reporterContact.trim())) {
      setError("Mohon lengkapi nama dan kontak WhatsApp/email, atau aktifkan mode Lapor Anonim.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("category", category);
      formData.append("urgency", urgency);
      formData.append("description", description);
      formData.append("is_anonymous", String(isAnonymous));
      if (!isAnonymous) {
        formData.append("reporter_name", reporterName);
        formData.append("reporter_contact", reporterContact);
      }
      if (proofFile) {
        formData.append("proof", proofFile);
      }

      const res = await fetch("/api/complaints", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as {
        error?: string;
        complaint?: {
          ticket_number: string;
          category: string;
          urgency: ComplaintUrgency;
          is_anonymous: boolean;
        };
      };

      if (!res.ok || !payload.complaint) {
        setError(payload.error || "Gagal mencatat pengaduan.");
        return;
      }

      setReceipt(payload.complaint);
      setDescription("");
      setReporterName("");
      setReporterContact("");
      setProofFile(null);
    } catch {
      setError("Terjadi gangguan jaringan saat mengirim laporan.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyTicket = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.ticket_number);
      setCopiedTicket(true);
      setTimeout(() => setCopiedTicket(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (receipt) {
    return (
      <div className="space-y-5 rounded-2xl border border-emerald-500/35 bg-card p-6 shadow-card sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-ink">
              Laporan Pengaduan Tercatat
            </h2>
            <p className="text-sm text-ink-muted">
              Simpan nomor tiket berikut sebagai referensi tindak lanjut bersama
              tim Advokasi & Pengurus Inti KEMASS Mesir.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border-strong bg-surface-muted p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Ticket className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs text-ink-muted">Nomor Tiket Resmi</p>
              <p className="font-mono text-lg font-bold tracking-tight text-ink">
                {receipt.ticket_number}
              </p>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={copyTicket}>
            {copiedTicket ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Salin Tiket</span>
              </>
            )}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="neutral">{receipt.category}</Badge>
          <Badge
            variant={
              receipt.urgency === "emergency"
                ? "danger"
                : receipt.urgency === "medium"
                ? "warning"
                : "neutral"
            }
          >
            Urgensi: {receipt.urgency}
          </Badge>
          <Badge variant={receipt.is_anonymous ? "primary" : "success"}>
            {receipt.is_anonymous
              ? "Mode Anonim (Identitas Dihilangkan)"
              : "Pelapor Teridentifikasi"}
          </Badge>
        </div>

        <Button onClick={() => setReceipt(null)} variant="secondary">
          Buat laporan baru
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8"
    >
      {/* Toggle Lapor Anonim */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-muted/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            {isAnonymous ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">
              Mode Lapor Anonim
            </p>
            <p className="text-xs leading-relaxed text-ink-muted">
              Aktifkan apabila Anda ingin menyembunyikan nama dan kontak.
              Sistem tidak menyimpan identitas apa pun saat mode ini aktif.
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isAnonymous}
          onClick={() => setIsAnonymous((v) => !v)}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-150 ${
            isAnonymous
              ? "border-primary bg-primary"
              : "border-border-strong bg-card"
          }`}
        >
          <span
            className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-150 ${
              isAnonymous ? "translate-x-6" : "translate-x-1"
            }`}
          />
          <span className="sr-only">Toggle Lapor Anonim</span>
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="cmp-category"
            className="block text-sm font-semibold text-ink"
          >
            Kategori Aduan
          </label>
          <Select
            id="cmp-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {COMPLAINT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <span className="block text-sm font-semibold text-ink">
            Tingkat Urgensi
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: "low", label: "Rendah" },
                { value: "medium", label: "Sedang" },
                { value: "emergency", label: "Darurat" },
              ] as const
            ).map((opt) => {
              const selected = urgency === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setUrgency(opt.value)}
                  className={`h-11 rounded-lg border text-sm font-semibold transition-[background-color,border-color,color] duration-150 ${
                    selected
                      ? opt.value === "emergency"
                        ? "border-red-600 bg-red-600 text-white"
                        : "border-primary bg-primary text-primary-foreground"
                      : "border-border-strong bg-card text-ink hover:bg-surface-muted"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {!isAnonymous && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="cmp-name"
              className="block text-sm font-semibold text-ink"
            >
              Nama Pelapor
            </label>
            <Input
              id="cmp-name"
              required={!isAnonymous}
              placeholder="Nama lengkap Anda"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="cmp-contact"
              className="block text-sm font-semibold text-ink"
            >
              Kontak (WhatsApp / Email)
            </label>
            <Input
              id="cmp-contact"
              required={!isAnonymous}
              placeholder="+2010xxxxxxxx"
              value={reporterContact}
              onChange={(e) => setReporterContact(e.target.value)}
            />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="cmp-desc"
          className="block text-sm font-semibold text-ink"
        >
          Deskripsi & Kronologi Masalah
        </label>
        <Textarea
          id="cmp-desc"
          required
          rows={6}
          placeholder="Jelaskan lokasi kejadian di Mesir, waktu, pihak terkait, serta bentuk bantuan yang dibutuhkan..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="cmp-proof"
          className="block text-sm font-semibold text-ink"
        >
          Unggah Bukti Pendukung (Opsional — Foto/Screenshot/PDF, maks. 10 MB)
        </label>
        <label
          htmlFor="cmp-proof"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-muted/50 px-4 py-5 text-center transition-colors duration-150 hover:border-primary/60 hover:bg-surface-muted"
        >
          <FileUp className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium text-ink">
            {proofFile
              ? `${proofFile.name} (${Math.round(proofFile.size / 1024)} KB)`
              : "Pilih foto bukti atau berkas PDF untuk diunggah ke bucket privat"}
          </span>
          <span className="text-xs text-ink-muted">
            Hanya dapat diakses oleh Super Admin berwenang
          </span>
          <input
            id="cmp-proof"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            onChange={handleProofChange}
            className="sr-only"
          />
        </label>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-800 dark:text-red-300"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="text-xs text-ink-muted">
          Sistem otomatis menerbitkan nomor tiket resmi setelah laporan dikirim.
        </p>
        <Button type="submit" size="lg" disabled={submitting}>
          <Ticket className="h-4 w-4" />
          <span>
            {submitting ? "Memproses tiket..." : "Kirim Laporan & Buat Tiket"}
          </span>
        </Button>
      </div>
    </form>
  );
}
