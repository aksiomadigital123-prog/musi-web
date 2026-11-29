"use client";

import { useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatTanggalSingkat } from "@/lib/utils";
import type { Comment } from "@/types/database.types";

interface CommentsModeratorProps {
  initialComments: Comment[];
}

export function CommentsModerator({
  initialComments,
}: CommentsModeratorProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [busyId, setBusyId] = useState<string | null>(null);

  const moderate = async (
    id: string,
    action: "approve" | "reject" | "delete"
  ) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/comments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      if (res.ok) {
        if (action === "delete") {
          setComments((prev) => prev.filter((c) => c.id !== id));
        } else {
          setComments((prev) =>
            prev.map((c) =>
              c.id === id ? { ...c, is_approved: action === "approve" } : c
            )
          );
        }
      }
    } finally {
      setBusyId(null);
    }
  };

  if (comments.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-ink-muted">
        Belum ada komentar pembaca yang masuk.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <article
          key={comment.id}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:flex-row sm:items-center"
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-ink">
                {comment.author_name}
              </span>
              <Badge variant="neutral">{comment.affiliation_tag}</Badge>
              <Badge variant={comment.is_approved ? "success" : "warning"}>
                {comment.is_approved ? "Tayang" : "Menunggu Persetujuan"}
              </Badge>
              <span className="text-xs text-ink-muted">
                {formatTanggalSingkat(comment.created_at)}
              </span>
            </div>
            <p className="text-sm text-ink/90">{comment.content}</p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {!comment.is_approved ? (
              <button
                type="button"
                disabled={busyId === comment.id}
                onClick={() => moderate(comment.id, "approve")}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Setujui</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={busyId === comment.id}
                onClick={() => moderate(comment.id, "reject")}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-surface-muted px-3 text-xs font-semibold text-ink hover:bg-border disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" />
                <span>Sembunyikan</span>
              </button>
            )}
            <button
              type="button"
              disabled={busyId === comment.id}
              onClick={() => moderate(comment.id, "delete")}
              aria-label="Hapus komentar"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 text-red-700 hover:bg-red-500/20 dark:text-red-300 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
