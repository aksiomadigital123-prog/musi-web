"use client";

import { useState } from "react";
import { CheckCircle2, MessageSquare, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { formatTanggalIndo } from "@/lib/utils";
import type { Comment } from "@/types/database.types";

interface CommentSectionProps {
  articleId: string;
  initialComments: Comment[];
}

export function CommentSection({
  articleId,
  initialComments,
}: CommentSectionProps) {
  const [comments] = useState<Comment[]>(initialComments);
  const [authorName, setAuthorName] = useState("");
  const [affiliationTag, setAffiliationTag] = useState("");
  const [content, setContent] = useState("");
  const [websiteTrap, setWebsiteTrap] = useState(""); // Honeypot anti-spam
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (authorName.trim().length < 2 || content.trim().length < 5) {
      setFeedback({
        type: "error",
        message: "Mohon isi nama (minimal 2 huruf) dan komentar Anda dengan jelas.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          article_id: articleId,
          author_name: authorName,
          affiliation_tag: affiliationTag || "Warga KEMASS",
          content,
          website: websiteTrap,
        }),
      });

      const payload = (await res.json()) as { message?: string; error?: string };

      if (!res.ok) {
        setFeedback({
          type: "error",
          message:
            payload.error ||
            "Komentar belum dapat dikirim. Silakan tunggu sebentar dan coba lagi.",
        });
        return;
      }

      setAuthorName("");
      setAffiliationTag("");
      setContent("");
      setFeedback({
        type: "success",
        message:
          payload.message ||
          "Komentar Anda telah diterima dan sedang menunggu persetujuan kurasi redaksi.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi gangguan jaringan saat mengirim komentar.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="comments-section"
      aria-labelledby="comments-heading"
      className="mt-12 scroll-mt-24 border-t border-border pt-10"
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-5 w-5 text-primary" />
          <h2 id="comments-heading" className="text-xl font-bold text-ink">
            Tanggapan Pembaca ({comments.length})
          </h2>
        </div>
      </div>

      {/* Form Komentar Publik */}
      <form
        onSubmit={handleSubmit}
        className="mb-8 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
      >
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-ink">
            Tulis Tanggapan Anda
          </h3>
          <p className="text-xs text-ink-muted">
            Dilindungi pembatasan frekuensi pengiriman dan moderasi redaksi
            sebelum tayang.
          </p>
        </div>

        {/* Honeypot hidden field */}
        <div className="hidden" aria-hidden="true">
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={websiteTrap}
            onChange={(e) => setWebsiteTrap(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="comment-name"
              className="block text-xs font-semibold text-ink"
            >
              Nama Lengkap
            </label>
            <Input
              id="comment-name"
              name="author_name"
              required
              maxLength={80}
              placeholder="Contoh: Ahmad Farhan"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="comment-affiliation"
              className="block text-xs font-semibold text-ink"
            >
              Tag Afiliasi / Distrik
            </label>
            <Input
              id="comment-affiliation"
              name="affiliation_tag"
              maxLength={80}
              placeholder="Contoh: Ushuluddin Tk. 2 — Hay Asyir"
              value={affiliationTag}
              onChange={(e) => setAffiliationTag(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="comment-content"
            className="block text-xs font-semibold text-ink"
          >
            Isi Komentar
          </label>
          <Textarea
            id="comment-content"
            name="content"
            required
            rows={4}
            maxLength={1000}
            placeholder="Tuliskan tanggapan yang konstruktif, santun, dan relevan dengan topik..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        {feedback && (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                : "border-red-500/30 bg-red-500/10 text-red-800 dark:text-red-300"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Mengirim komentar..." : "Kirim Komentar"}
          </Button>
        </div>
      </form>

      {/* Daftar Komentar Disetujui */}
      {comments.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface-muted/50 p-6 text-center text-sm text-ink-muted">
          Belum ada komentar yang tayang. Jadilah pembaca pertama yang
          memberikan tanggapan.
        </div>
      ) : (
        <ul className="space-y-4">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-ink">
                    {comment.author_name}
                  </span>
                  <Badge variant="neutral">{comment.affiliation_tag}</Badge>
                </div>
                <time
                  dateTime={comment.created_at}
                  className="text-xs text-ink-muted"
                >
                  {formatTanggalIndo(comment.created_at)}
                </time>
              </div>
              <p className="text-sm leading-relaxed text-ink/90">
                {comment.content}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
