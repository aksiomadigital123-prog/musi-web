"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, ImageOff, Sparkles, X } from "lucide-react";
import { Mascot } from "@/components/ui/Mascot";
import { cn } from "@/lib/utils";

export const POPUP_DISMISS_STORAGE_KEY = "musi_popup_dismissed_until";
export const POPUP_DISMISS_DURATION_MS = 24 * 60 * 60 * 1000;

export interface InfographicPopupProps {
  active: boolean;
  title: string;
  imageUrl: string;
  targetUrl?: string;
  showOncePerDay: boolean;
}

export function resolveSafePopupTargetUrl(rawUrl?: string | null): string | null {
  const cleaned = (rawUrl ?? "").trim();
  if (!cleaned) return null;
  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) {
    return cleaned;
  }
  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned;
  }
  return null;
}

export function InfographicPopup({
  active,
  title,
  imageUrl,
  targetUrl,
  showOncePerDay,
}: InfographicPopupProps) {
  const titleId = useId();
  const checkboxId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const cleanImageUrl = (imageUrl ?? "").trim();
  const cleanTitle = (title ?? "").trim() || "Pengumuman Redaksi Musi Jurnal";
  const safeTargetUrl = resolveSafePopupTargetUrl(targetUrl);
  const isExternalTarget = Boolean(
    safeTargetUrl && /^https?:\/\//i.test(safeTargetUrl)
  );
  const canActivate = active && cleanImageUrl.length > 0;

  const [rendered, setRendered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [dontShowToday, setDontShowToday] = useState(showOncePerDay);
  const [imgBroken, setImgBroken] = useState(false);

  useEffect(() => {
    setDontShowToday(showOncePerDay);
  }, [showOncePerDay]);

  useEffect(() => {
    setImgBroken(false);
  }, [cleanImageUrl]);

  // Periksa status aktif & localStorage (24 jam) pada client mount
  useEffect(() => {
    if (!canActivate) {
      setVisible(false);
      setRendered(false);
      return;
    }

    let isDismissed = false;
    try {
      const rawUntil = window.localStorage.getItem(POPUP_DISMISS_STORAGE_KEY);
      if (rawUntil) {
        const dismissedUntil = Number(rawUntil);
        if (Number.isFinite(dismissedUntil) && dismissedUntil > Date.now()) {
          isDismissed = true;
        } else {
          window.localStorage.removeItem(POPUP_DISMISS_STORAGE_KEY);
        }
      }
    } catch {
      // Abaikan jika browser membatasi akses localStorage
    }

    if (isDismissed) {
      setRendered(false);
      setVisible(false);
      return;
    }

    setRendered(true);
    let focusTimer: ReturnType<typeof setTimeout> | null = null;
    const raf = requestAnimationFrame(() => {
      setVisible(true);
      focusTimer = setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 60);
    });

    return () => {
      cancelAnimationFrame(raf);
      if (focusTimer) clearTimeout(focusTimer);
    };
  }, [canActivate]);

  const persistDismissPreference = useCallback(() => {
    if (!dontShowToday) return;
    try {
      const until = Date.now() + POPUP_DISMISS_DURATION_MS;
      window.localStorage.setItem(POPUP_DISMISS_STORAGE_KEY, String(until));
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, [dontShowToday]);

  const handleClose = useCallback(() => {
    persistDismissPreference();
    setVisible(false);
    setTimeout(() => {
      setRendered(false);
    }, 300);
  }, [persistDismissPreference]);

  const handleActionClick = useCallback(() => {
    persistDismissPreference();
    setVisible(false);
    setTimeout(() => {
      setRendered(false);
    }, 220);
  }, [persistDismissPreference]);

  // Tutup dengan Escape & kunci scroll latar saat popup terbuka
  useEffect(() => {
    if (!rendered) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [rendered, handleClose]);

  if (!canActivate || !rendered) {
    return null;
  }

  const posterNode = !imgBroken ? (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={cleanImageUrl}
      alt={cleanTitle}
      onError={() => setImgBroken(true)}
      className="max-h-[52dvh] w-auto max-w-full rounded-xl object-contain shadow-sm sm:max-h-[58vh]"
    />
  ) : (
    <div className="flex h-52 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-card/80 px-4 text-center text-xs text-ink-muted">
      <ImageOff className="h-6 w-6 text-primary/70" />
      <p className="font-semibold text-ink">Poster infografis belum dapat dimuat</p>
      <p>Periksa URL atau unggahan gambar poster di Dashboard Redaksi.</p>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={handleClose}
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm transition-opacity duration-300 sm:p-5",
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border-strong bg-card shadow-float transition-[transform,opacity] duration-300 ease-out sm:max-w-xl",
          visible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        )}
      >
        {/* Header Ringkas + Sentuhan Maskot & Tombol Close Aksesibel */}
        <header className="flex items-start justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="shrink-0 rounded-xl border border-border bg-primary-soft/60 p-1">
              <Mascot
                expression="happy-waving"
                size={38}
                interactive
                priority
                alt="Maskot Musi Jurnal menyapa pembaca beranda"
              />
            </div>

            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-amber-900 dark:text-amber-300">
                <Mascot expression="curious-reader" size={24} alt="" className="-my-1" />
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>Infografis &amp; Warta Utama</span>
              </div>
              <h2
                id={titleId}
                className="line-clamp-2 text-base font-bold leading-snug text-ink sm:text-lg"
              >
                {cleanTitle}
              </h2>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Tutup popup pengumuman"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-surface-muted text-ink transition-colors duration-150 hover:border-primary/50 hover:bg-primary-soft hover:text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Area Gambar Infografis Responsif */}
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-surface-muted/70 p-2.5 sm:p-4">
          {safeTargetUrl ? (
            isExternalTarget ? (
              <a
                href={safeTargetUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleActionClick}
                className="group relative flex items-center justify-center rounded-xl transition-transform duration-200 hover:scale-[1.01] focus-visible:outline-2"
                title={`Buka ${cleanTitle}`}
              >
                {posterNode}
              </a>
            ) : (
              <Link
                href={safeTargetUrl}
                onClick={handleActionClick}
                className="group relative flex items-center justify-center rounded-xl transition-transform duration-200 hover:scale-[1.01]"
                title={`Buka ${cleanTitle}`}
              >
                {posterNode}
              </Link>
            )
          ) : (
            posterNode
          )}
        </div>

        {/* Footer Interaktif: Checkbox + Aksi */}
        <footer className="flex flex-col gap-3 border-t border-border bg-surface-muted/85 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <label
            htmlFor={checkboxId}
            className="inline-flex cursor-pointer select-none items-center gap-2 text-xs font-medium text-ink-muted hover:text-ink sm:text-sm"
          >
            <input
              id={checkboxId}
              type="checkbox"
              checked={dontShowToday}
              onChange={(e) => setDontShowToday(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong text-primary accent-primary"
            />
            <span>Jangan tampilkan lagi hari ini</span>
          </label>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-border-strong bg-card px-3.5 text-xs font-semibold text-ink transition-colors duration-150 hover:bg-surface-muted sm:text-sm"
            >
              Tutup
            </button>

            {safeTargetUrl &&
              (isExternalTarget ? (
                <a
                  href={safeTargetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleActionClick}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm transition-opacity duration-150 hover:opacity-90 sm:text-sm"
                >
                  <span>Lihat Selengkapnya</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <Link
                  href={safeTargetUrl}
                  onClick={handleActionClick}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm transition-opacity duration-150 hover:opacity-90 sm:text-sm"
                >
                  <span>Lihat Selengkapnya</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ))}
          </div>
        </footer>
      </div>
    </div>
  );
}
