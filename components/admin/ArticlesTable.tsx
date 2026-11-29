"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Edit3, ExternalLink, FilePlus2, Quote, Search } from "lucide-react";
import {
  extractArticleQuotePrefill,
  SocialCardModal,
  type SocialCardPrefill,
} from "@/components/admin/SocialCardGenerator";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Field";
import {
  formatTanggalSingkat,
  getArticleHref,
  getRubricLabel,
} from "@/lib/utils";
import type { Article, ArticleStatus } from "@/types/database.types";

interface ArticlesTableProps {
  articles: Article[];
}

export function ArticlesTable({ articles }: ArticlesTableProps) {
  const [statusFilter, setStatusFilter] = useState<"all" | ArticleStatus>(
    "all"
  );
  const [query, setQuery] = useState("");
  const [activeCardPrefill, setActiveCardPrefill] =
    useState<SocialCardPrefill | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (
        q &&
        !a.title.toLowerCase().includes(q) &&
        !a.author_display_name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [articles, query, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { value: "all", label: "Semua Status" },
              { value: "published", label: "Terbit" },
              { value: "draft", label: "Draf" },
              { value: "archived", label: "Arsip" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold sm:text-sm ${
                statusFilter === tab.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-ink hover:bg-surface-muted"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul atau penulis..."
              className="pl-9"
              aria-label="Cari artikel di CMS"
            />
          </div>
          <Link
            href="/admin/articles/new"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <FilePlus2 className="h-4 w-4" />
            <span className="hidden sm:inline">Tulis Baru</span>
          </Link>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-ink-muted">
          Tidak ada artikel yang cocok dengan filter saat ini.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((art) => (
            <article
              key={art.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary">{getRubricLabel(art.rubric)}</Badge>
                  <Badge
                    variant={
                      art.status === "published"
                        ? "success"
                        : art.status === "draft"
                        ? "warning"
                        : "neutral"
                    }
                  >
                    {art.status === "published"
                      ? "Terbit"
                      : art.status === "draft"
                      ? "Draf"
                      : "Arsip"}
                  </Badge>
                  {art.is_featured && <Badge variant="accent">Liputan Utama</Badge>}
                  {art.is_breaking && <Badge variant="danger">Ticker</Badge>}
                </div>

                <h2 className="truncate text-base font-bold text-ink">
                  {art.title}
                </h2>

                <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                  <span>
                    Penulis:{" "}
                    <strong className="text-ink">
                      {art.author_display_name}
                    </strong>
                  </span>
                  <span>Afiliasi: {art.author_affiliation}</span>
                  <span>
                    Diperbarui: {formatTanggalSingkat(art.updated_at)}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveCardPrefill(extractArticleQuotePrefill(art))}
                  title="Buat kartu kutipan media sosial"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface-muted px-3 text-xs font-semibold text-ink hover:border-primary/40 hover:text-primary"
                >
                  <Quote className="h-3.5 w-3.5 text-primary" />
                  <span>Kartu</span>
                </button>
                {art.status === "published" && (
                  <Link
                    href={getArticleHref(art.section, art.slug)}
                    target="_blank"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface-muted px-3 text-xs font-medium text-ink hover:text-primary"
                  >
                    <span>Lihat</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
                <Link
                  href={`/admin/articles/${art.id}/edit`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3.5 text-xs font-semibold text-ink hover:bg-surface-muted"
                >
                  <Edit3 className="h-3.5 w-3.5 text-primary" />
                  <span>Sunting</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeCardPrefill && (
        <SocialCardModal
          open={Boolean(activeCardPrefill)}
          onClose={() => setActiveCardPrefill(null)}
          prefill={activeCardPrefill}
        />
      )}
    </div>
  );
}
