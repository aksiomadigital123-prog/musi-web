"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Mascot, type MascotExpression } from "@/components/ui/Mascot";
import { cn } from "@/lib/utils";
import type {
  ArticleReactionSummary,
  ArticleReactionType,
} from "@/types/database.types";

interface ReactionOption {
  type: ArticleReactionType;
  label: string;
  expression: MascotExpression;
}

const REACTION_OPTIONS: ReactionOption[] = [
  {
    type: "insightful",
    label: "Mencerahkan",
    expression: "inspired-idea",
  },
  {
    type: "proud",
    label: "Membanggakan",
    expression: "proud-trophy",
  },
  {
    type: "love",
    label: "Suka Banget",
    expression: "affectionate-book-hug",
  },
  {
    type: "surprised",
    label: "Bikin Kaget",
    expression: "surprised",
  },
  {
    type: "amusing",
    label: "Menghibur",
    expression: "laughing",
  },
];

interface ArticleReactionsProps {
  articleId: string;
  initialSummary: ArticleReactionSummary;
}

export function ArticleReactions({
  articleId,
  initialSummary,
}: ArticleReactionsProps) {
  const [summary, setSummary] = useState<ArticleReactionSummary>(initialSummary);
  const [bouncingType, setBouncingType] =
    useState<ArticleReactionType | null>(null);
  const [pendingType, setPendingType] =
    useState<ArticleReactionType | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  // Sinkronkan status reaksi personal pembaca berdasarkan cookie perangkat
  useEffect(() => {
    let cancelled = false;
    async function syncPersonalReactions() {
      try {
        const res = await fetch(
          `/api/reactions?articleId=${encodeURIComponent(articleId)}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const fresh = (await res.json()) as ArticleReactionSummary;
        if (!cancelled && fresh?.counts) {
          setSummary(fresh);
        }
      } catch {
        // Gunakan data awal server jika offline
      }
    }
    void syncPersonalReactions();
    return () => {
      cancelled = true;
    };
  }, [articleId]);

  useEffect(() => {
    if (!bouncingType) return;
    const timer = setTimeout(() => setBouncingType(null), 500);
    return () => clearTimeout(timer);
  }, [bouncingType]);

  const handleToggle = async (type: ArticleReactionType) => {
    if (pendingType === type) return;
    setStatusError(null);
    setBouncingType(type);

    const previousSnapshot = summary;
    const wasActive = summary.userReactions.includes(type);

    // Optimistic UI update
    const nextCounts = {
      ...summary.counts,
      [type]: Math.max(0, (summary.counts[type] ?? 0) + (wasActive ? -1 : 1)),
    };
    const nextUserReactions = wasActive
      ? summary.userReactions.filter((item) => item !== type)
      : [...summary.userReactions, type];
    const nextTotal = Math.max(0, summary.total + (wasActive ? -1 : 1));

    setSummary({
      ...summary,
      counts: nextCounts,
      userReactions: nextUserReactions,
      total: nextTotal,
    });

    setPendingType(type);
    try {
      const res = await fetch("/api/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId,
          reactionType: type,
        }),
      });
      const payload = (await res.json()) as Partial<ArticleReactionSummary> & {
        error?: string;
      };
      if (!res.ok || !payload.counts) {
        setSummary(previousSnapshot);
        setStatusError(payload.error || "Gagal menyimpan reaksi.");
        return;
      }
      setSummary({
        counts: payload.counts,
        userReactions: payload.userReactions ?? [],
        total: payload.total ?? 0,
        persistedToDb: Boolean(payload.persistedToDb),
      });
    } catch {
      setSummary(previousSnapshot);
      setStatusError("Koneksi terputus saat mengirim reaksi.");
    } finally {
      setPendingType(null);
    }
  };

  return (
    <section
      aria-label="Reaksi pembaca terhadap artikel"
      className="my-8 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Reaksi Cepat Pembaca</span>
          </p>
          <h2 className="text-base font-bold text-ink sm:text-lg">
            Bagaimana kesanmu setelah membaca tulisan ini?
          </h2>
        </div>

        <span className="inline-flex items-center rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-semibold text-ink-muted">
          {summary.total} reaksi warga
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 sm:gap-3">
        {REACTION_OPTIONS.map((opt) => {
          const isActive = summary.userReactions.includes(opt.type);
          const count = summary.counts[opt.type] ?? 0;
          const isBouncing = bouncingType === opt.type;

          return (
            <button
              key={opt.type}
              type="button"
              onClick={() => void handleToggle(opt.type)}
              aria-pressed={isActive}
              aria-label={`${opt.label} (${count} reaksi)`}
              className={cn(
                "group relative flex flex-col items-center justify-between gap-2 rounded-2xl border px-3 py-3.5 text-center transition-[background-color,border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 active:scale-95",
                isActive
                  ? "border-primary bg-primary-soft shadow-sm ring-1 ring-primary/25"
                  : "border-border bg-surface-muted/50 hover:border-border-strong hover:bg-surface-muted"
              )}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-primary"
                />
              )}

              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center transition-transform duration-200 group-hover:scale-110",
                  isBouncing && "animate-reaction-bounce"
                )}
              >
                <Mascot
                  expression={opt.expression}
                  size={44}
                  alt={opt.label}
                />
              </div>

              <div className="space-y-1">
                <span
                  className={cn(
                    "block text-xs font-semibold leading-tight",
                    isActive ? "text-primary" : "text-ink"
                  )}
                >
                  {opt.label}
                </span>
                <span
                  className={cn(
                    "inline-flex min-w-[2rem] items-center justify-center rounded-full px-2 py-0.5 font-mono text-xs font-bold tabular-nums",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-ink-muted ring-1 ring-border"
                  )}
                >
                  {count}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {statusError && (
        <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
          {statusError}
        </p>
      )}
    </section>
  );
}
