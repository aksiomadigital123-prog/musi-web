"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileEdit, FileText, Phone } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import {
  formatTanggalSingkat,
  getRubricLabel,
  getSubmissionStatusLabel,
} from "@/lib/utils";
import type { Submission, SubmissionStatus } from "@/types/database.types";

interface SubmissionsTableProps {
  initialSubmissions: Submission[];
}

export function SubmissionsTable({
  initialSubmissions,
}: SubmissionsTableProps) {
  const router = useRouter();
  const [items, setItems] = useState<Submission[]>(initialSubmissions);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleStatusChange = async (id: string, status: SubmissionStatus) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "update", status }),
      });
      const payload = (await res.json()) as { submission?: Submission };
      if (res.ok && payload.submission) {
        setItems((prev) =>
          prev.map((item) => (item.id === id ? payload.submission! : item))
        );
        setFeedback("Status kurasi diperbarui.");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleConvertToDraft = async (id: string) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "convert" }),
      });
      const payload = (await res.json()) as {
        convertedArticle?: { id: string };
      };
      if (res.ok && payload.convertedArticle?.id) {
        router.push(`/admin/articles/${payload.convertedArticle.id}/edit`);
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-800 dark:text-emerald-300"
        >
          {feedback}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-ink-muted">
          Belum ada naskah kiriman warga di meja kurasi.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((sub) => (
            <article
              key={sub.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">
                      {getRubricLabel(sub.target_rubric)}
                    </Badge>
                    <Badge
                      variant={
                        sub.status === "accepted"
                          ? "success"
                          : sub.status === "rejected"
                          ? "danger"
                          : sub.status === "reviewing"
                          ? "warning"
                          : "neutral"
                      }
                    >
                      {getSubmissionStatusLabel(sub.status)}
                    </Badge>
                    <span className="text-xs text-ink-muted">
                      Masuk {formatTanggalSingkat(sub.created_at)}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-ink">{sub.title}</h2>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                    <span>
                      Pengirim:{" "}
                      <strong className="text-ink">{sub.sender_name}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-primary" />
                      {sub.whatsapp_number}
                    </span>
                    {sub.file_name && (
                      <span className="inline-flex items-center gap-1 text-primary">
                        <FileText className="h-3.5 w-3.5" />
                        {sub.file_name}
                      </span>
                    )}
                  </div>

                  {sub.content_text && (
                    <p className="line-clamp-3 rounded-xl bg-surface-muted/70 p-3 text-sm leading-relaxed text-ink/90">
                      {sub.content_text}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:w-64 lg:flex-col">
                  <Select
                    aria-label={`Ubah status ${sub.title}`}
                    value={sub.status}
                    disabled={busyId === sub.id}
                    onChange={(e) =>
                      handleStatusChange(
                        sub.id,
                        e.target.value as SubmissionStatus
                      )
                    }
                  >
                    <option value="pending">Menunggu Kurasi</option>
                    <option value="reviewing">Sedang Ditelaah</option>
                    <option value="accepted">Diterima Redaksi</option>
                    <option value="rejected">Dikembalikan</option>
                  </Select>

                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busyId === sub.id}
                    onClick={() => handleConvertToDraft(sub.id)}
                  >
                    <FileEdit className="h-4 w-4" />
                    <span>
                      {sub.converted_article_id
                        ? "Buka Draf Artikel"
                        : "Jadikan Draf Artikel"}
                    </span>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
