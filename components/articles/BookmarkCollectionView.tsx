"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { ArticleBody } from "@/components/articles/ArticleBody";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { AuthorBox } from "@/components/articles/AuthorBox";
import { Badge } from "@/components/ui/Badge";
import { Mascot } from "@/components/ui/Mascot";
import { MascotLoader } from "@/components/ui/MascotLoader";
import {
  useBookmarks,
  type BookmarkedArticle,
} from "@/lib/hooks/useBookmarks";
import {
  formatTanggalIndo,
  formatTanggalSingkat,
  getArticleHref,
  getRubricLabel,
} from "@/lib/utils";

export function BookmarkCollectionView() {
  const {
    bookmarks,
    count,
    isLoaded,
    removeBookmark,
    clearAllBookmarks,
  } = useBookmarks();
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [activeOfflineArticle, setActiveOfflineArticle] =
    useState<BookmarkedArticle | null>(null);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (!confirmClearAll) return;
    const timer = setTimeout(() => setConfirmClearAll(false), 3500);
    return () => clearTimeout(timer);
  }, [confirmClearAll]);

  useEffect(() => {
    if (!activeOfflineArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveOfflineArticle(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeOfflineArticle]);

  return (
    <div className="mx-auto max-w-container space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Halaman Bookmark */}
      <div className="flex flex-col justify-between gap-5 rounded-3xl border border-border bg-card p-6 shadow-card sm:flex-row sm:items-end sm:p-8">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">
              <Bookmark className="h-3.5 w-3.5" />
              <span>Baca Nanti &amp; Arsip Lokal</span>
            </Badge>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                isOnline
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
              }`}
            >
              {isOnline ? (
                <>
                  <Wifi className="h-3.5 w-3.5" />
                  <span>Terhubung</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>Mode Offline Siap Baca</span>
                </>
              )}
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Artikel Tersimpan ({count})
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
            Daftar warta, wacana turots, dan panduan yang kamu tandai tersimpan
            aman di perangkat ini sehingga tetap dapat dibaca kapan saja bahkan
            saat koneksi internet terputus.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/kabar"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3.5 text-xs font-semibold text-ink transition-colors hover:border-primary/40 hover:text-primary sm:text-sm"
          >
            <span>Kabar KEMASS</span>
          </Link>
          <Link
            href="/wacana"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3.5 text-xs font-semibold text-ink transition-colors hover:border-primary/40 hover:text-primary sm:text-sm"
          >
            <span>Cerita &amp; Wacana</span>
          </Link>

          {count > 0 && (
            <button
              type="button"
              onClick={() => {
                if (!confirmClearAll) {
                  setConfirmClearAll(true);
                  return;
                }
                clearAllBookmarks();
                setConfirmClearAll(false);
              }}
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors sm:text-sm ${
                confirmClearAll
                  ? "border-red-600 bg-red-600 text-white hover:bg-red-700"
                  : "border-red-500/30 bg-red-500/10 text-red-700 hover:bg-red-500/20 dark:text-red-300"
              }`}
            >
              <Trash2 className="h-4 w-4" />
              <span>{confirmClearAll ? "Klik Lagi: Hapus Semua" : "Hapus Semua"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Konten Bookmark */}
      {!isLoaded ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-3xl border border-border bg-card p-8">
          <MascotLoader
            expression="curious-reader"
            size="md"
            text="Memuat daftar artikel tersimpan di perangkat..."
          />
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-5 rounded-3xl border border-dashed border-border-strong bg-card px-6 py-14 text-center shadow-card">
          <Mascot
            expression="bored-coffee-break"
            size="xl"
            interactive
            alt="Maskot Musi Jurnal minum kopi saat daftar bookmark kosong"
          />
          <div className="max-w-md space-y-2">
            <h2 className="text-xl font-bold text-ink">
              Belum ada artikel yang kamu simpan untuk dibaca nanti.
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              Ketuk ikon pita bookmark di kartu berita, esai wacana turots, atau
              panduan kuliah Al-Azhar untuk menyimpannya agar bisa dibaca offline.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/kabar"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <span>Jelajahi Kabar KEMASS</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/wacana"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-border-strong bg-surface-muted px-4 text-sm font-semibold text-ink transition-colors hover:bg-border"
            >
              <span>Baca Cerita &amp; Wacana</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bookmarks.map((item) => (
            <div key={item.id} className="flex flex-col gap-2.5">
              <div className="flex-1">
                <ArticleCard article={item} />
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs shadow-sm">
                <span className="truncate text-ink-muted">
                  Disimpan {formatTanggalSingkat(item.savedAt)}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveOfflineArticle(item)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary-soft px-3 font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Baca Offline</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBookmark(item.id)}
                    aria-label={`Hapus ${item.title} dari daftar tersimpan`}
                    title="Hapus dari tersimpan"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-muted text-ink-muted hover:border-red-500/40 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Pembaca Offline (Full Content dari localStorage) */}
      {activeOfflineArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Mode Baca Offline: ${activeOfflineArticle.title}`}
          onClick={() => setActiveOfflineArticle(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-border-strong bg-canvas shadow-float"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                <BookOpen className="h-4 w-4" />
                <span>Pembaca Offline • Tersimpan Lokal</span>
              </div>
              <div className="flex items-center gap-2">
                {isOnline && (
                  <Link
                    href={getArticleHref(
                      activeOfflineArticle.section,
                      activeOfflineArticle.slug
                    )}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface-muted px-2.5 text-xs font-medium text-ink hover:text-primary"
                  >
                    <span>Buka Halaman Penuh</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setActiveOfflineArticle(null)}
                  aria-label="Tutup pembaca offline"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-muted text-ink hover:bg-border"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-8">
              <header className="space-y-3 border-b border-border pb-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="primary">
                    {getRubricLabel(activeOfflineArticle.rubric)}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatTanggalIndo(activeOfflineArticle.published_at)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    {activeOfflineArticle.reading_time_minutes} mnt baca
                  </span>
                </div>
                <h2 className="text-2xl font-bold leading-snug text-ink sm:text-3xl">
                  {activeOfflineArticle.title}
                </h2>
                <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
                  {activeOfflineArticle.excerpt}
                </p>
                <AuthorBox
                  name={activeOfflineArticle.author_display_name}
                  affiliation={activeOfflineArticle.author_affiliation}
                />
              </header>

              <ArticleBody content={activeOfflineArticle.content} hideBanner />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
