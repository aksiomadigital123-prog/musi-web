"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useBookmarks } from "@/lib/hooks/useBookmarks";
import { cn } from "@/lib/utils";
import type { Article } from "@/types/database.types";

interface BookmarkButtonProps {
  article: Article;
  variant?: "icon" | "pill" | "rail";
  className?: string;
}

export function BookmarkButton({
  article,
  variant = "icon",
  className,
}: BookmarkButtonProps) {
  const { isBookmarked, toggleBookmark, isLoaded } = useBookmarks();
  const [justActivated, setJustActivated] = useState(false);

  const saved = isLoaded && (isBookmarked(article.id) || isBookmarked(article.slug));

  useEffect(() => {
    if (!justActivated) return;
    const timer = setTimeout(() => setJustActivated(false), 450);
    return () => clearTimeout(timer);
  }, [justActivated]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const nowSaved = toggleBookmark(article);
    if (nowSaved) {
      setJustActivated(true);
    }
  };

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        aria-label={
          saved
            ? `Hapus ${article.title} dari daftar baca nanti`
            : `Simpan ${article.title} untuk dibaca offline`
        }
        title={saved ? "Tersimpan di Baca Nanti" : "Simpan untuk baca offline"}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-200 active:scale-95",
          saved
            ? "border-primary/45 bg-primary-soft text-primary shadow-sm"
            : "border-border bg-card text-ink-muted hover:border-border-strong hover:bg-surface-muted hover:text-ink",
          className
        )}
      >
        {saved ? (
          <BookmarkCheck
            className={cn(
              "h-4 w-4 fill-primary/20 text-primary transition-transform duration-300",
              justActivated && "scale-125 -rotate-6"
            )}
          />
        ) : (
          <Bookmark className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
        )}
        <span>{saved ? "Tersimpan" : "Simpan"}</span>
      </button>
    );
  }

  if (variant === "rail") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        aria-label={
          saved
            ? `Hapus ${article.title} dari bookmark`
            : `Simpan ${article.title} ke bookmark`
        }
        title={saved ? "Hapus dari tersimpan" : "Simpan untuk baca offline"}
        className={cn(
          "inline-flex h-10 w-10 items-center justify-center rounded-xl transition-[background-color,color,transform] duration-200 active:scale-95",
          saved
            ? "bg-primary text-primary-foreground shadow-sm"
            : "bg-surface-muted text-ink hover:bg-primary/15 hover:text-primary",
          justActivated && "scale-110",
          className
        )}
      >
        {saved ? (
          <BookmarkCheck
            className={cn(
              "h-4 w-4 transition-transform duration-300",
              justActivated && "scale-125 -rotate-6"
            )}
          />
        ) : (
          <Bookmark className="h-4 w-4" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={
        saved
          ? `Hapus ${article.title} dari bookmark`
          : `Simpan ${article.title} untuk dibaca nanti`
      }
      title={saved ? "Tersimpan (klik untuk hapus)" : "Simpan artikel"}
      className={cn(
        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-[background-color,border-color,color,transform] duration-200 active:scale-90",
        saved
          ? "border-primary/45 bg-primary-soft text-primary"
          : "border-border bg-surface-muted text-ink-muted hover:border-primary/40 hover:text-primary",
        justActivated && "ring-2 ring-primary/35",
        className
      )}
    >
      {saved ? (
        <BookmarkCheck
          className={cn(
            "h-4 w-4 fill-primary/20 transition-transform duration-300",
            justActivated && "scale-125 -rotate-6"
          )}
        />
      ) : (
        <Bookmark className="h-4 w-4" />
      )}
    </button>
  );
}
