"use client";

import { useMemo, useState } from "react";
import { Check, Link2, MessageCircle, Quote, Send } from "lucide-react";
import {
  extractArticleQuotePrefill,
  SocialCardModal,
} from "@/components/admin/SocialCardGenerator";
import { BookmarkButton } from "@/components/articles/BookmarkButton";
import type { Article } from "@/types/database.types";

interface ShareBarProps {
  title: string;
  path: string;
  article?: Article;
}

export function ShareBar({ title, path, article }: ShareBarProps) {
  const [copied, setCopied] = useState(false);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);

  const cardPrefill = useMemo(() => {
    if (article) {
      return extractArticleQuotePrefill(article);
    }
    return {
      title,
      quote: title,
      author: "Redaksi Musi Jurnal",
      rubricLabel: "Musi Jurnal",
      slug: path.split("/").pop(),
    };
  }, [article, path, title]);

  const getShareUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}${path}`;
    }
    return path;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const openShare = (platform: "whatsapp" | "telegram") => {
    const url = getShareUrl();
    const text = `${title} — Musi Jurnal KEMASS Mesir`;
    if (platform === "whatsapp") {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <>
      {/* Desktop Floating Vertical Share Rail */}
      <aside
        aria-label="Bagikan & simpan artikel"
        className="hidden xl:fixed xl:left-6 xl:top-36 xl:z-30 xl:flex xl:flex-col xl:gap-2 xl:rounded-2xl xl:border xl:border-border xl:bg-card xl:p-2.5 xl:shadow-card"
      >
        <span className="px-1 text-center text-[11px] font-semibold text-ink-muted">
          Bagikan
        </span>
        <button
          type="button"
          onClick={() => openShare("whatsapp")}
          aria-label="Bagikan ke WhatsApp"
          title="Bagikan ke WhatsApp"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/15 text-emerald-700 transition-colors duration-150 hover:bg-emerald-600 hover:text-white dark:text-emerald-300"
        >
          <MessageCircle className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => openShare("telegram")}
          aria-label="Bagikan ke Telegram"
          title="Bagikan ke Telegram"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600/15 text-sky-700 transition-colors duration-150 hover:bg-sky-600 hover:text-white dark:text-sky-300"
        >
          <Send className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Salin tautan artikel"
          title="Salin tautan"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-ink transition-colors duration-150 hover:bg-primary hover:text-primary-foreground"
        >
          {copied ? (
            <Check className="h-4 w-4" />
          ) : (
            <Link2 className="h-4 w-4" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setQuoteModalOpen(true)}
          aria-label="Buat kartu kutipan media sosial"
          title="Buat Kartu Kutipan"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-amber-900 transition-colors duration-150 hover:bg-accent hover:text-accent-foreground dark:text-amber-300"
        >
          <Quote className="h-4 w-4" />
        </button>
        {article && <BookmarkButton article={article} variant="rail" />}
      </aside>

      {/* Inline / Mobile Floating Share Bar */}
      <div className="sticky bottom-3 z-30 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-strong bg-card/95 px-4 py-2.5 shadow-float backdrop-blur-md xl:hidden">
        <span className="text-xs font-semibold text-ink-muted">
          Bagikan warta
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openShare("whatsapp")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:opacity-90"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={() => openShare("telegram")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-sky-600 px-3 text-xs font-semibold text-white hover:opacity-90"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Telegram</span>
          </button>
          <button
            type="button"
            onClick={() => setQuoteModalOpen(true)}
            aria-label="Buat Kartu Kutipan"
            title="Buat Kartu Kutipan"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-500/35 bg-accent-soft px-3 text-xs font-semibold text-amber-900 hover:bg-accent hover:text-accent-foreground dark:text-amber-200"
          >
            <Quote className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Kartu Kutipan</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Salin tautan"
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-surface-muted px-2.5 text-xs font-medium text-ink"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Link2 className="h-3.5 w-3.5" />
            )}
          </button>
          {article && <BookmarkButton article={article} variant="pill" />}
        </div>
      </div>

      {/* Desktop Inline Actions strip inside article flow (also accessible on xl+ without searching left rail) */}
      <div className="hidden xl:flex xl:flex-wrap xl:items-center xl:justify-between xl:gap-3 xl:rounded-2xl xl:border xl:border-border xl:bg-card xl:px-5 xl:py-3.5 xl:shadow-card">
        <span className="text-sm font-medium text-ink-muted">
          Bagikan, buat kartu kutipan media sosial, atau simpan untuk dibaca offline:
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setQuoteModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-amber-500/35 bg-accent-soft px-3.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-accent hover:text-accent-foreground dark:text-amber-200"
          >
            <Quote className="h-3.5 w-3.5" />
            <span>Buat Kartu Kutipan</span>
          </button>
          {article && <BookmarkButton article={article} variant="pill" />}
        </div>
      </div>

      <SocialCardModal
        open={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        prefill={cardPrefill}
      />
    </>
  );
}
