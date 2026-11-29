"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, Share, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const PWA_DISMISS_STORAGE_KEY = "musi_pwa_dismissed_until";
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari

export function PwaManager() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [isInstalled, setIsInstalled] = useState(false);

  // Registrasi Service Worker
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.warn("[PWA] Registrasi service worker dilewati:", err);
      });
    }
  }, []);

  // Deteksi status instalasi & prompt install browser
  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    try {
      const untilRaw = window.localStorage.getItem(PWA_DISMISS_STORAGE_KEY);
      if (untilRaw && Number(untilRaw) > Date.now()) {
        setDismissed(true);
      } else {
        setDismissed(false);
      }
    } catch {
      setDismissed(false);
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
    if (isIos && isSafari) {
      setShowIosGuide(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowIosGuide(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(
        PWA_DISMISS_STORAGE_KEY,
        String(Date.now() + DISMISS_DURATION_MS)
      );
    } catch {
      // Abaikan bila localStorage tidak tersedia
    }
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } catch {
      setDeferredPrompt(null);
    }
  };

  // Jangan tampilkan banner di CMS /admin atau bila sudah terpasang / ditutup
  if (
    pathname?.startsWith("/admin") ||
    isInstalled ||
    dismissed ||
    (!deferredPrompt && !showIosGuide)
  ) {
    return null;
  }

  return (
    <aside
      aria-label="Pasang Aplikasi Musi Jurnal"
      className="animate-drawer-slide-down fixed inset-x-3 bottom-3 z-40 mx-auto max-w-md rounded-2xl border border-border-strong bg-card/95 p-3.5 shadow-float backdrop-blur-md sm:inset-x-auto sm:bottom-5 sm:right-5 print:hidden"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-muted p-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/pwa-favicon-192.png"
            alt="Ikon Aplikasi Musi Jurnal"
            width={36}
            height={36}
            className="h-8 w-8 object-contain"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
              <Smartphone className="h-3.5 w-3.5 text-primary" />
              <span>Pasang Musi Jurnal di Ponsel</span>
            </p>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Tutup banner pemasangan aplikasi"
              className="rounded-md p-1 text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {deferredPrompt ? (
            <>
              <p className="text-xs leading-relaxed text-ink-muted">
                Akses kabar KEMASS, jadwal sholat Kairo, dan bookmark baca
                offline lebih cepat seperti aplikasi native.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleInstallClick()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Pasang Aplikasi</span>
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-medium text-ink-muted hover:bg-surface-muted hover:text-ink"
                >
                  Nanti Saja
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs leading-relaxed text-ink-muted">
              Di Safari iOS, ketuk ikon{" "}
              <Share className="inline h-3.5 w-3.5 text-primary" />{" "}
              <strong>Bagikan</strong> lalu pilih{" "}
              <strong>Tambah ke Layar Utama</strong> untuk memasang Musi Jurnal.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
