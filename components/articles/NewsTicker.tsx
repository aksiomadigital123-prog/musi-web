"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play, Radio } from "lucide-react";
import { cn, getArticleHref, getRubricLabel } from "@/lib/utils";
import type { Article } from "@/types/database.types";

interface NewsTickerProps {
  items: Article[];
}

function buildTrackSequence(items: Article[]): Article[] {
  if (items.length === 0) return [];
  const sequence: Article[] = [];
  let charBudget = 0;

  // Pastikan panjang satu track cukup untuk mengisi penuh wadah max-w-container
  // sehingga loop translateX(-50%) antara Track A & Track B selalu mulus tanpa jeda.
  for (let pass = 0; pass < 12; pass += 1) {
    for (const item of items) {
      sequence.push(item);
      charBudget += item.title.length + 24;
    }
    if (sequence.length >= 4 && charBudget >= 280) {
      break;
    }
  }

  return sequence;
}

export function NewsTicker({ items }: NewsTickerProps) {
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(mediaQuery.matches);
    syncPreference();

    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  if (items.length === 0) return null;

  const trackSequence = buildTrackSequence(items);

  const safeIndex = activeIndex % items.length;
  const currentItem = items[safeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % items.length);
  };

  const renderTrackItems = (isDuplicate: boolean) =>
    trackSequence.map((article, idx) => (
      <span
        key={`${isDuplicate ? "track-b" : "track-a"}-${article.id}-${idx}`}
        className="inline-flex shrink-0 items-center gap-6 sm:gap-8"
      >
        <Link
          href={getArticleHref(article.section, article.slug)}
          tabIndex={isDuplicate ? -1 : undefined}
          className="inline-flex shrink-0 items-center gap-2 text-sm text-ink transition-colors duration-150 hover:text-primary"
        >
          <span className="shrink-0 font-semibold text-primary">
            [{getRubricLabel(article.rubric)}]
          </span>
          <span className="font-medium">{article.title}</span>
        </Link>
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent/80"
        />
      </span>
    ));

  return (
    <section
      aria-label="Warta Terkini"
      className="border-b border-border bg-surface-muted/80"
    >
      <div className="mx-auto flex max-w-container items-center gap-2.5 px-4 py-2 sm:gap-3 sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center gap-1.5 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
          <Radio className="h-3.5 w-3.5" />
          <span>
            Warta<span className="hidden min-[400px]:inline"> Terkini</span>
          </span>
        </div>

        {reducedMotion ? (
          <>
            {/* Fallback Aksesibel (prefers-reduced-motion): satu headline aktif dengan navigasi manual */}
            <div
              aria-live="polite"
              aria-atomic="true"
              className="flex w-full min-w-0 flex-1 items-center overflow-hidden"
            >
              <Link
                href={getArticleHref(currentItem.section, currentItem.slug)}
                title={currentItem.title}
                className="flex min-w-0 flex-1 items-center gap-2 text-sm text-ink transition-colors duration-150 hover:text-primary"
              >
                <span className="shrink-0 font-semibold text-primary">
                  [{getRubricLabel(currentItem.rubric)}]
                </span>
                <span className="truncate font-medium">
                  {currentItem.title}
                </span>
              </Link>
            </div>

            {items.length > 1 && (
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="hidden text-xs font-medium tabular-nums text-ink-muted sm:inline">
                  {safeIndex + 1}/{items.length}
                </span>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Warta sebelumnya"
                  title="Warta sebelumnya"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-ink-muted hover:text-ink"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Warta berikutnya"
                  title="Warta berikutnya"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-ink-muted hover:text-ink"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Wadah Luar Marquee: overflow-hidden whitespace-nowrap w-full flex items-center */}
            <div className="group flex w-full min-w-0 flex-1 items-center overflow-hidden whitespace-nowrap">
              {/* Jalur Ticker (-50% seamless): flex flex-nowrap items-center shrink-0 min-w-full */}
              <div
                style={paused ? { animationPlayState: "paused" } : undefined}
                className={cn(
                  "flex w-max min-w-full shrink-0 flex-nowrap items-center will-change-transform animate-ticker hover:[animation-play-state:paused] group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
                )}
              >
                {/* Track A */}
                <div className="flex shrink-0 flex-nowrap items-center gap-6 pr-6 sm:gap-8 sm:pr-8">
                  {renderTrackItems(false)}
                </div>

                {/* Track B (duplikat persis untuk infinite loop tanpa jeda) */}
                <div
                  aria-hidden="true"
                  className="flex shrink-0 flex-nowrap items-center gap-6 pr-6 sm:gap-8 sm:pr-8"
                >
                  {renderTrackItems(true)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Lanjutkan ticker berita" : "Jeda ticker berita"}
              aria-pressed={paused}
              title={paused ? "Lanjutkan" : "Jeda"}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-card text-ink-muted transition-colors hover:text-ink"
            >
              {paused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
