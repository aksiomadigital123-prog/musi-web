"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Clock, CornerDownLeft, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Mascot } from "@/components/ui/Mascot";
import { MascotLoader } from "@/components/ui/MascotLoader";
import {
  cn,
  formatTanggalSingkat,
  getArticleHref,
  getRubricLabel,
} from "@/lib/utils";
import type { ArticleSearchResult, ArticleSection } from "@/types/database.types";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const DEBOUNCE_MS = 280;
const MIN_AUTOFILL_LENGTH = 2;
const QUICK_SUGGESTIONS = ["Al-Azhar", "KEMASS", "Beasiswa", "Diktat"];

const SECTION_SHORT_LABEL: Record<ArticleSection, string> = {
  kabar: "Kabar",
  wacana: "Wacana",
  info: "Info",
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderHighlightedText(text: string, query: string): React.ReactNode {
  const cleaned = query.trim();
  if (!cleaned) return text;

  const tokens = Array.from(
    new Set(
      [cleaned, ...cleaned.split(/\s+/)]
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
    )
  ).sort((a, b) => b.length - a.length);

  if (tokens.length === 0) return text;

  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "gi");
  const segments = text.split(pattern);

  return segments.map((part, idx) => {
    if (!part) return null;
    const isMatch = tokens.some(
      (token) => part.toLowerCase() === token.toLowerCase()
    );
    if (isMatch) {
      return (
        <mark
          key={idx}
          className="rounded bg-accent-soft px-0.5 font-bold text-primary dark:text-accent"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const router = useRouter();
  const listboxId = useId();
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ArticleSearchResult[]>([]);
  const [debouncing, setDebouncing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const latestRequestId = useRef(0);
  const activeControllerRef = useRef<AbortController | null>(null);

  // Manage fade-in backdrop + pop-in container mount/unmount lifecycle
  useEffect(() => {
    if (open) {
      setRendered(true);
      let focusTimer: ReturnType<typeof setTimeout> | null = null;
      const raf = requestAnimationFrame(() => {
        setVisible(true);
        focusTimer = setTimeout(() => {
          inputRef.current?.focus();
        }, 40);
      });
      return () => {
        cancelAnimationFrame(raf);
        if (focusTimer) clearTimeout(focusTimer);
      };
    } else {
      setVisible(false);
      const exitTimer = setTimeout(() => {
        setRendered(false);
        setQuery("");
        setResults([]);
        setSearched(false);
        setDebouncing(false);
        setLoading(false);
        setActiveIndex(-1);
        activeControllerRef.current?.abort();
      }, 200);
      return () => clearTimeout(exitTimer);
    }
  }, [open]);

  const executeSearch = useCallback(async (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    activeControllerRef.current?.abort();
    const controller = new AbortController();
    activeControllerRef.current = controller;
    const reqId = ++latestRequestId.current;

    setDebouncing(false);
    setLoading(true);

    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(trimmed)}`,
        { signal: controller.signal }
      );
      if (reqId !== latestRequestId.current) return;

      if (res.ok) {
        const payload = (await res.json()) as {
          results?: ArticleSearchResult[];
        };
        const items = payload.results ?? [];
        setResults(items);
        setSearched(true);
        setActiveIndex(items.length > 0 ? 0 : -1);
      } else {
        setResults([]);
        setSearched(true);
        setActiveIndex(-1);
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError" && reqId === latestRequestId.current) {
        setResults([]);
        setSearched(true);
        setActiveIndex(-1);
      }
    } finally {
      if (reqId === latestRequestId.current) {
        setLoading(false);
      }
    }
  }, []);

  // Debounced live autofill when >= 2 characters entered
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();

    if (!trimmed) {
      latestRequestId.current += 1;
      activeControllerRef.current?.abort();
      setResults([]);
      setSearched(false);
      setDebouncing(false);
      setLoading(false);
      setActiveIndex(-1);
      return;
    }

    if (trimmed.length < MIN_AUTOFILL_LENGTH) {
      latestRequestId.current += 1;
      activeControllerRef.current?.abort();
      setResults([]);
      setSearched(false);
      setDebouncing(false);
      setLoading(false);
      setActiveIndex(-1);
      return;
    }

    setDebouncing(true);
    const timer = setTimeout(() => {
      void executeSearch(trimmed);
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [query, open, executeSearch]);

  // Keep keyboard-selected result scrolled into view
  useEffect(() => {
    if (activeIndex < 0) return;
    const el = optionRefs.current[activeIndex];
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  // Global Escape safeguard while modal is open
  useEffect(() => {
    if (!open) return;
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [open, onClose]);

  const navigateToItem = useCallback(
    (item: ArticleSearchResult) => {
      onClose();
      router.push(getArticleHref(item.section, item.slug));
    },
    [onClose, router]
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === "ArrowDown") {
      if (results.length === 0) return;
      e.preventDefault();
      setActiveIndex((prev) =>
        prev < 0 || prev >= results.length - 1 ? 0 : prev + 1
      );
      return;
    }

    if (e.key === "ArrowUp") {
      if (results.length === 0) return;
      e.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? results.length - 1 : prev - 1
      );
      return;
    }

    if (e.key === "Enter") {
      if (results.length > 0) {
        const chosen = results[activeIndex >= 0 ? activeIndex : 0];
        if (chosen) {
          e.preventDefault();
          navigateToItem(chosen);
          return;
        }
      }
      if (query.trim().length > 0) {
        e.preventDefault();
        void executeSearch(query.trim());
      }
    }
  };

  const applyQuickKeyword = (keyword: string) => {
    setQuery(keyword);
    inputRef.current?.focus();
  };

  if (!rendered) return null;

  const trimmed = query.trim();
  const isTypingOrFetching =
    trimmed.length > 0 && (debouncing || loading || trimmed.length < MIN_AUTOFILL_LENGTH);
  const isEmptyResult =
    trimmed.length >= MIN_AUTOFILL_LENGTH &&
    searched &&
    !debouncing &&
    !loading &&
    results.length === 0;
  const activeOptionId =
    activeIndex >= 0 && results[activeIndex]
      ? `${listboxId}-option-${results[activeIndex].id}`
      : undefined;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-14 backdrop-blur-sm transition-opacity duration-200 sm:pt-20",
        visible ? "opacity-100" : "opacity-0 pointer-events-none"
      )}
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian cepat artikel Musi Jurnal"
      onClick={onClose}
    >
      <div
        className={cn(
          "w-full max-w-2xl overflow-hidden rounded-2xl border border-border-strong bg-card shadow-float transition-[transform,opacity] duration-200 ease-out",
          visible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Input Pencarian */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-primary" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listboxId}
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Cari judul warta, kajian turots, beasiswa, atau diktat..."
            className="w-full bg-transparent text-base text-ink placeholder:text-ink-muted focus:outline-none"
            aria-label="Kata kunci pencarian"
          />

          {isTypingOrFetching && (
            <div
              className="hidden shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-ink-muted sm:inline-flex"
              aria-hidden="true"
            >
              <MascotLoader size={20} compact text="" className="py-0" />
              <span>Menelaah...</span>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-muted transition-colors duration-150 hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body Dropdown & Maskot Kontekstual */}
        <div className="max-h-[62vh] overflow-y-auto p-3 sm:p-4">
          {!trimmed ? (
            <div className="flex flex-col items-center gap-4 px-2 py-4 sm:flex-row sm:items-start">
              <div className="flex shrink-0 flex-col items-center">
                <Mascot
                  expression="curious-reader"
                  size="md"
                  interactive
                  alt="Maskot Musi Jurnal siap menemani pencarian artikel"
                />
              </div>

              <div className="flex-1 space-y-3 text-center sm:text-left">
                <div>
                  <p className="text-sm font-bold text-ink">
                    Cari warta, kajian turots, &amp; panduan Masisir
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Ketik minimal 2 huruf untuk melihat saran otomatis instan dari
                    indeks <code className="text-primary">pg_trgm</code>.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Kata kunci cepat
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                    {[...QUICK_SUGGESTIONS, "Turots", "Hay Asyir"].map(
                      (suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => applyQuickKeyword(suggestion)}
                          className="rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-xs font-semibold text-ink transition-[background-color,border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-primary-soft hover:text-primary"
                        >
                          {suggestion}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : trimmed.length < MIN_AUTOFILL_LENGTH ? (
            <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
              <Mascot expression="thinking" size="md" interactive />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-ink">
                  Tambahkan satu huruf lagi...
                </p>
                <p className="text-xs text-ink-muted">
                  Ketik minimal 2 karakter agar saran otomatis artikel tampil di sini.
                </p>
              </div>
            </div>
          ) : (debouncing || loading) && results.length === 0 ? (
            <MascotLoader
              expression="thinking"
              size="md"
              text="Menelusuri warta & indeks artikel Musi Jurnal..."
            />
          ) : isEmptyResult ? (
            <div className="flex flex-col items-center justify-center gap-3 py-7 text-center">
              <Mascot
                expression="bored-coffee-break"
                size="lg"
                interactive
                alt="Maskot beristirahat sejenak karena hasil pencarian kosong"
              />
              <div className="space-y-1">
                <p className="text-sm font-bold text-ink">
                  Belum ada artikel yang cocok dengan &ldquo;{query}&rdquo;
                </p>
                <p className="max-w-md text-xs leading-relaxed text-ink-muted">
                  Coba periksa ejaan atau pilih topik populer di bawah ini untuk
                  menampilkan warta dan panduan terkait.
                </p>
              </div>

              <div className="mt-1 flex flex-wrap justify-center gap-2">
                {QUICK_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => applyQuickKeyword(suggestion)}
                    className="rounded-lg border border-border-strong bg-surface-muted px-3.5 py-1.5 text-xs font-semibold text-ink transition-[background-color,border-color,color] duration-150 hover:border-primary/50 hover:bg-primary-soft hover:text-primary"
                  >
                    Coba &ldquo;{suggestion}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {(debouncing || loading) && (
                <div className="flex items-center justify-between rounded-lg bg-surface-muted/80 px-3 py-1.5 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-2">
                    <MascotLoader size={20} compact text="" className="py-0" />
                    <span>Menyegarkan daftar saran untuk &ldquo;{query}&rdquo;...</span>
                  </span>
                </div>
              )}

              <ul
                id={listboxId}
                role="listbox"
                aria-label="Saran hasil pencarian"
                className="divide-y divide-border"
              >
                {results.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const href = getArticleHref(item.section, item.slug);
                  return (
                    <li
                      key={item.id}
                      id={`${listboxId}-option-${item.id}`}
                      role="option"
                      aria-selected={isActive}
                    >
                      <Link
                        ref={(el) => {
                          optionRefs.current[idx] = el;
                        }}
                        href={href}
                        onClick={onClose}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={cn(
                          "group flex items-start justify-between gap-4 rounded-xl px-3.5 py-3 transition-[background-color,border-color] duration-150",
                          isActive
                            ? "bg-primary-soft/75 ring-1 ring-inset ring-primary/35"
                            : "hover:bg-surface-muted"
                        )}
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge
                              variant={
                                item.section === "kabar"
                                  ? "primary"
                                  : item.section === "wacana"
                                  ? "accent"
                                  : "neutral"
                              }
                            >
                              {SECTION_SHORT_LABEL[item.section]}
                            </Badge>
                            <span className="rounded-md border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                              {getRubricLabel(item.rubric)}
                            </span>
                            <span className="text-xs text-ink-muted">
                              {formatTanggalSingkat(item.published_at)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                              <Clock className="h-3 w-3 text-primary" />
                              {item.reading_time_minutes} mnt baca
                            </span>
                          </div>

                          <h4
                            className={cn(
                              "font-semibold leading-snug transition-colors duration-150",
                              isActive
                                ? "text-primary"
                                : "text-ink group-hover:text-primary"
                            )}
                          >
                            {renderHighlightedText(item.title, query)}
                          </h4>

                          <p className="line-clamp-1 text-xs text-ink-muted">
                            {renderHighlightedText(item.excerpt, query)}
                          </p>
                        </div>

                        <div className="mt-1 flex shrink-0 items-center gap-1.5">
                          {isActive && (
                            <span className="hidden items-center gap-1 rounded border border-primary/30 bg-card px-1.5 py-0.5 text-[10px] font-semibold text-primary sm:inline-flex">
                              <CornerDownLeft className="h-2.5 w-2.5" />
                              Buka
                            </span>
                          )}
                          <ArrowUpRight
                            className={cn(
                              "h-4 w-4 transition-transform duration-150",
                              isActive
                                ? "translate-x-0.5 -translate-y-0.5 text-primary"
                                : "text-ink-muted group-hover:text-primary"
                            )}
                          />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Footer Petunjuk Keyboard */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-muted/70 px-4 py-2.5 text-xs text-ink-muted">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                ↑
              </kbd>
              <kbd className="rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                ↓
              </kbd>
              <span>Pilih</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                Enter
              </kbd>
              <span>Buka artikel</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold text-ink">
              Esc
            </kbd>
            <span>Tutup</span>
          </span>
        </div>
      </div>
    </div>
  );
}
