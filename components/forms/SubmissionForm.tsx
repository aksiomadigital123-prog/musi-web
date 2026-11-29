"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  FileText,
  FileUp,
  Send,
  ShieldAlert,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Mascot } from "@/components/ui/Mascot";

const TARGET_RUBRICS = [
  { value: "opinion", label: "Musi Opinion (Esai & Gagasan Ilmiah)" },
  { value: "feature", label: "Musi Feature (Kisah & Profil)" },
  { value: "news", label: "Musi News (Warta Singkat)" },
  { value: "report", label: "Musi Report (Liputan Mendalam)" },
  { value: "panduan", label: "Musi Info — Panduan Masisir" },
];

export function SubmissionForm() {
  const [senderName, setSenderName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [targetRubric, setTargetRubric] = useState("opinion");
  const [title, setTitle] = useState("");
  const [contentText, setContentText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    id: string;
    title: string;
    fileName?: string | null;
  } | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    if (!showSuccessModal) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowSuccessModal(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [showSuccessModal]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (!selected) {
      setFile(null);
      return;
    }
    const allowedExt = /\.(pdf|docx|doc)$/i;
    if (!allowedExt.test(selected.name)) {
      setError("Format dokumen harus berupa .pdf atau .docx.");
      e.target.value = "";
      setFile(null);
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError("Ukuran file maksimal 10 MB.");
      e.target.value = "";
      setFile(null);
      return;
    }
    setError(null);
    setFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!contentText.trim() && !file) {
      setError(
        "Mohon isi naskah di kolom teks atau unggah berkas dokumen (.docx/.pdf)."
      );
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("sender_name", senderName);
      formData.append("whatsapp_number", whatsapp);
      formData.append("target_rubric", targetRubric);
      formData.append("title", title);
      formData.append("content_text", contentText);
      if (file) {
        formData.append("file", file);
      }

      const res = await fetch("/api/submissions", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as {
        error?: string;
        submission?: { id: string; title: string; file_name?: string | null };
      };

      if (!res.ok || !payload.submission) {
        setError(payload.error || "Gagal mengirim naskah. Silakan coba lagi.");
        return;
      }

      setSuccessInfo({
        id: payload.submission.id,
        title: payload.submission.title,
        fileName: payload.submission.file_name,
      });
      setShowSuccessModal(true);
      setSenderName("");
      setWhatsapp("");
      setTitle("");
      setContentText("");
      setFile(null);
    } catch {
      setError("Terjadi gangguan koneksi saat mengunggah naskah.");
    } finally {
      setSubmitting(false);
    }
  };

  if (successInfo) {
    return (
      <>
        {showSuccessModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="submission-modal-title"
            onClick={() => setShowSuccessModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm transition-opacity duration-200"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-drawer-slide-down relative w-full max-w-md rounded-2xl border border-border-strong bg-card p-6 text-center shadow-float sm:p-8"
            >
              <button
                type="button"
                onClick={() => setShowSuccessModal(false)}
                aria-label="Tutup dialog"
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mx-auto mb-3 flex justify-center">
                <Mascot
                  expression="excited-celebrating"
                  size="lg"
                  interactive
                  alt="Maskot merayakan naskah berhasil dikirim"
                />
              </div>

              <h2
                id="submission-modal-title"
                className="text-xl font-bold text-ink"
              >
                Alhamdulillah, Naskah Terkirim!
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Tulisan{" "}
                <strong className="text-ink">&ldquo;{successInfo.title}&rdquo;</strong>{" "}
                sudah berada di meja kurasi redaksi Musi Jurnal.
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Button onClick={() => setShowSuccessModal(false)}>
                  Lihat Ringkasan Status
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowSuccessModal(false);
                    setSuccessInfo(null);
                  }}
                >
                  Kirim Tulisan Lain
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-emerald-500/35 bg-card p-6 shadow-card sm:p-8">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
            <Mascot
              expression="shy-blushing"
              size="md"
              interactive
              alt="Maskot berterima kasih atas kontribusi tulisan"
              className="shrink-0"
            />
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Terkirim ke Meja Kurasi</span>
              </div>
              <h2 className="text-xl font-bold text-ink">
                Naskah Berhasil Diterima Meja Kurasi
              </h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                Tulisan berjudul{" "}
                <strong className="text-ink">&ldquo;{successInfo.title}&rdquo;</strong>{" "}
                telah masuk ke antrean redaksi dengan status{" "}
                <span className="font-semibold text-primary">Menunggu Kurasi</span>.
                {successInfo.fileName
                  ? ` Lampiran dokumen (${successInfo.fileName}) telah tersimpan.`
                  : ""}
              </p>
              <p className="text-xs text-ink-muted">
                Tim penyunting Musi Jurnal akan menghubungi Anda melalui WhatsApp
                apabila naskah lolos kurasi untuk penyuntingan akhir.
              </p>
              <div className="pt-3">
                <Button
                  onClick={() => {
                    setShowSuccessModal(false);
                    setSuccessInfo(null);
                  }}
                  variant="outline"
                >
                  Kirim tulisan lain
                </Button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="sub-name"
            className="block text-sm font-semibold text-ink"
          >
            Nama Lengkap Penulis
          </label>
          <Input
            id="sub-name"
            required
            placeholder="Nama lengkap sesuai identitas"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="sub-wa"
            className="block text-sm font-semibold text-ink"
          >
            Nomor WhatsApp Aktif
          </label>
          <Input
            id="sub-wa"
            type="tel"
            required
            placeholder="+2010xxxxxxxx atau +628xxxxxxxx"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="sub-rubric"
            className="block text-sm font-semibold text-ink"
          >
            Rubrik Target
          </label>
          <Select
            id="sub-rubric"
            value={targetRubric}
            onChange={(e) => setTargetRubric(e.target.value)}
          >
            {TARGET_RUBRICS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="sub-title"
            className="block text-sm font-semibold text-ink"
          >
            Judul Tulisan / Usulan Judul
          </label>
          <Input
            id="sub-title"
            required
            placeholder="Tuliskan judul naskah yang ringkas dan menarik"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="sub-content"
          className="block text-sm font-semibold text-ink"
        >
          Isi Naskah Langsung{" "}
          <span className="font-normal text-ink-muted">
            (Opsional jika mengunggah berkas; gunakan [arab]...[/arab] untuk
            kutipan Arab turots)
          </span>
        </label>
        <Textarea
          id="sub-content"
          rows={8}
          placeholder="Tulis atau tempel draf tulisan Anda di sini..."
          value={contentText}
          onChange={(e) => setContentText(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="sub-file"
          className="block text-sm font-semibold text-ink"
        >
          Unggah Berkas Dokumen (.docx / .pdf, maks. 10 MB)
        </label>
        <label
          htmlFor="sub-file"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface-muted/50 px-4 py-6 text-center transition-colors duration-150 hover:border-primary/60 hover:bg-surface-muted"
        >
          <FileUp className="h-6 w-6 text-primary" />
          <div className="text-sm font-medium text-ink">
            {file ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <FileText className="h-4 w-4" />
                {file.name} ({Math.round(file.size / 1024)} KB)
              </span>
            ) : (
              "Klik untuk memilih berkas .docx atau .pdf dari perangkat Anda"
            )}
          </div>
          <p className="text-xs text-ink-muted">
            Berkas dikirim ke bucket aman redaksi Musi Jurnal
          </p>
          <input
            id="sub-file"
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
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
          Naskah masuk dengan status awal menanti kurasi tim redaksi.
        </p>
        <Button type="submit" size="lg" disabled={submitting}>
          <Send className="h-4 w-4" />
          <span>{submitting ? "Mengirim naskah..." : "Kirim ke Redaksi"}</span>
        </Button>
      </div>
    </form>
  );
}
