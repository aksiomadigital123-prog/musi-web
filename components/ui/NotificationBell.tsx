"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  Bell,
  BellRing,
  BookOpen,
  Check,
  Clock,
  Loader2,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LOCAL_PREFS_KEY = "musi_notification_prefs_v1";

interface NotificationPreferences {
  notify_articles: boolean;
  notify_prayer: boolean;
}

function urlBase64ToUint8Array(base64String: string): BufferSource {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function getStoredPreferences(): NotificationPreferences {
  if (typeof window === "undefined") {
    return { notify_articles: true, notify_prayer: true };
  }
  try {
    const raw = localStorage.getItem(LOCAL_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        notify_articles: parsed.notify_articles ?? true,
        notify_prayer: parsed.notify_prayer ?? true,
      };
    }
  } catch {
    // Abaikan error localStorage
  }
  return { notify_articles: true, notify_prayer: true };
}

export function NotificationBell({
  className,
}: {
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [prefs, setPrefs] = useState<NotificationPreferences>(getStoredPreferences);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const popoverRef = useRef<HTMLDivElement>(null);

  // Periksa dukungan Web Push & status Service Worker saat mount
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);
    setPermission(Notification.permission);

    navigator.serviceWorker.ready.then(async (reg) => {
      try {
        const sub = await reg.pushManager.getSubscription();
        setIsSubscribed(Boolean(sub));
      } catch {
        setIsSubscribed(false);
      }
    });
  }, []);

  // Tutup popover saat klik di luar
  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  const handleTogglePreference = async (
    key: keyof NotificationPreferences,
    targetValue: boolean
  ) => {
    if (!isSupported) {
      setFeedback("Peramban Anda belum mendukung Web Push Notification.");
      return;
    }

    const nextPrefs = { ...prefs, [key]: targetValue };
    setPrefs(nextPrefs);
    try {
      localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify(nextPrefs));
    } catch {
      // Abaikan
    }

    // Jika kedua sakelar dimatikan, unsubscribe dari Push Manager
    if (!nextPrefs.notify_articles && !nextPrefs.notify_prayer) {
      startTransition(async () => {
        try {
          const reg = await navigator.serviceWorker.ready;
          const sub = await reg.pushManager.getSubscription();
          if (sub) {
            await fetch("/api/notifications/subscribe", {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ endpoint: sub.endpoint }),
            });
            await sub.unsubscribe();
          }
          setIsSubscribed(false);
          setFeedback("Semua notifikasi dinonaktifkan.");
        } catch (err) {
          console.error("[WebPush Unsubscribe] Error:", err);
        }
      });
      return;
    }

    // Jika setidaknya salah satu sakelar aktif, pastikan push subscription terdaftar
    startTransition(async () => {
      try {
        const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        if (!vapidPublicKey) {
          setFeedback("VAPID public key belum dikonfigurasi.");
          return;
        }

        let currentPerm = Notification.permission;
        if (currentPerm === "default") {
          currentPerm = await Notification.requestPermission();
          setPermission(currentPerm);
        }

        if (currentPerm !== "granted") {
          setFeedback("Izin notifikasi belum diberikan di peramban.");
          return;
        }

        const reg = await navigator.serviceWorker.ready;
        let sub = await reg.pushManager.getSubscription();

        if (!sub) {
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
          });
        }

        const subJson = sub.toJSON();
        const p256dh = subJson.keys?.p256dh;
        const auth = subJson.keys?.auth;

        if (!p256dh || !auth) {
          throw new Error("Kunci kriptografi subscription tidak lengkap.");
        }

        const res = await fetch("/api/notifications/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            endpoint: sub.endpoint,
            keys: { p256dh, auth },
            notify_articles: nextPrefs.notify_articles,
            notify_prayer: nextPrefs.notify_prayer,
          }),
        });

        if (res.ok) {
          setIsSubscribed(true);
          setFeedback("Preferensi notifikasi berhasil diperbarui.");
        } else {
          setFeedback("Gagal menyelaraskan preferensi ke server.");
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Gagal mendaftarkan notifikasi.";
        console.error("[WebPush Subscribe] Error:", err);
        setFeedback(msg);
      }
    });
  };

  const hasAnyActive = isSubscribed && (prefs.notify_articles || prefs.notify_prayer);

  return (
    <div className={cn("relative inline-block", className)} ref={popoverRef}>
      {/* Tombol Pemicu Popover */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Pengaturan Notifikasi Sholat & Warta"
        aria-expanded={open}
        title={
          hasAnyActive
            ? "Notifikasi aktif (Artikel & Sholat Kairo)"
            : "Aktifkan Notifikasi Artikel & Sholat Kairo"
        }
        className={cn(
          "relative inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border px-2 text-[11px] font-medium transition-[background-color,border-color,color] duration-150",
          hasAnyActive
            ? "border-primary/40 bg-primary-soft text-primary"
            : "border-border/80 bg-card/85 text-ink-muted hover:border-border-strong hover:bg-surface-muted hover:text-ink"
        )}
      >
        {hasAnyActive ? (
          <BellRing className="h-3.5 w-3.5 shrink-0 text-primary animate-pulse" />
        ) : (
          <Bell className="h-3.5 w-3.5 shrink-0" />
        )}
        <span className="hidden sm:inline">Notifikasi</span>
        {hasAnyActive && (
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
          </span>
        )}
      </button>

      {/* Popover Pengaturan */}
      {open && (
        <div
          role="dialog"
          aria-label="Panel Preferensi Notifikasi"
          className="absolute right-0 top-full z-50 mt-2 w-80 sm:w-96 rounded-2xl border border-border bg-card p-4 shadow-float animate-drawer-slide-down text-ink backdrop-blur-md"
        >
          {/* Header Panel */}
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <BellRing className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-ink">Preferensi Notifikasi</h3>
                <p className="text-[11px] text-ink-muted">Musi Jurnal &amp; Waktu Sholat Kairo</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-ink-muted hover:bg-surface-muted hover:text-ink"
              aria-label="Tutup panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Status Permission Warning */}
          {permission === "denied" && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-700 dark:text-red-300">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-[11px] leading-relaxed">
                Izin notifikasi diblokir di peramban Anda. Silakan buka pengaturan situs untuk mengizinkan notifikasi.
              </p>
            </div>
          )}

          {/* Sakelar Ganda: Artikel & Sholat */}
          <div className="mt-3.5 space-y-3">
            {/* Sakelar 1: Kabar & Artikel Baru */}
            <div className="flex items-start justify-between gap-3 rounded-xl border border-border/80 bg-surface-muted/50 p-3 transition-colors hover:bg-surface-muted">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-card text-primary shadow-xs">
                  <BookOpen className="h-3.5 w-3.5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">Kabar &amp; Artikel Baru</p>
                  <p className="text-[11px] leading-tight text-ink-muted">
                    Pemberitahuan seketika saat liputan, wacana turots, atau opini Masisir terbit.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex shrink-0 cursor-pointer items-center">
                <input
                  type="checkbox"
                  disabled={isPending || permission === "denied"}
                  checked={isSubscribed && prefs.notify_articles}
                  onChange={(e) => handleTogglePreference("notify_articles", e.target.checked)}
                  className="peer sr-only"
                />
                <div className="h-5 w-9 rounded-full bg-slate-300 transition-colors peer-checked:bg-primary peer-focus:outline-none dark:bg-slate-700">
                  <div
                    className={cn(
                      "h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200 mt-0.5 ml-0.5",
                      isSubscribed && prefs.notify_articles ? "translate-x-4" : "translate-x-0"
                    )}
                  />
                </div>
              </label>
            </div>

            {/* Sakelar 2: Pengingat Sholat Kairo */}
            <div className="flex items-start justify-between gap-3 rounded-xl border border-border/80 bg-surface-muted/50 p-3 transition-colors hover:bg-surface-muted">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-card text-accent shadow-xs">
                  <Clock className="h-3.5 w-3.5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">Pengingat Sholat Kairo</p>
                  <p className="text-[11px] leading-tight text-ink-muted">
                    Pemberitahuan getar saat masuk waktu Subuh, Dzuhur, Ashar, Maghrib, dan Isya Kairo (CLT).
                  </p>
                </div>
              </div>

              <label className="relative inline-flex shrink-0 cursor-pointer items-center">
                <input
                  type="checkbox"
                  disabled={isPending || permission === "denied"}
                  checked={isSubscribed && prefs.notify_prayer}
                  onChange={(e) => handleTogglePreference("notify_prayer", e.target.checked)}
                  className="peer sr-only"
                />
                <div className="h-5 w-9 rounded-full bg-slate-300 transition-colors peer-checked:bg-primary peer-focus:outline-none dark:bg-slate-700">
                  <div
                    className={cn(
                      "h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200 mt-0.5 ml-0.5",
                      isSubscribed && prefs.notify_prayer ? "translate-x-4" : "translate-x-0"
                    )}
                  />
                </div>
              </label>
            </div>
          </div>

          {/* Feedback & Loading Status */}
          <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-ink-muted">
            <span className="flex items-center gap-1.5">
              {isPending ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin text-primary" />
                  <span>Menyelaraskan langganan...</span>
                </>
              ) : feedback ? (
                <span className="text-primary font-medium">{feedback}</span>
              ) : isSubscribed ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3 w-3" />
                  <span>Langganan perangkat aktif</span>
                </span>
              ) : (
                <span>Belum berlangganan notifikasi</span>
              )}
            </span>

            <span className="text-[10px] text-ink-muted">PWA &amp; Web Push</span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Kartu Ajakan Halus Berlangganan Notifikasi (Cocok diletakkan di halaman Beranda / Setelah PWA terpasang)
 */
export function NotificationPromptCard() {
  const [dismissed, setDismissed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const isDismissed = localStorage.getItem("musi_notif_prompt_dismissed");
      if (isDismissed) setDismissed(true);

      if ("serviceWorker" in navigator && "PushManager" in window) {
        navigator.serviceWorker.ready.then(async (reg) => {
          const sub = await reg.pushManager.getSubscription();
          if (sub) setSubscribed(true);
        });
      }
    } catch {
      // Abaikan
    }
  }, []);

  if (dismissed || subscribed) return null;

  const handleQuickSubscribe = async () => {
    setSubscribing(true);
    try {
      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidPublicKey) return;

      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setDismissed(true);
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });
      }

      const subJson = sub.toJSON();
      if (subJson.keys?.p256dh && subJson.keys?.auth) {
        await fetch("/api/notifications/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            endpoint: sub.endpoint,
            keys: { p256dh: subJson.keys.p256dh, auth: subJson.keys.auth },
            notify_articles: true,
            notify_prayer: true,
          }),
        });
      }

      setSubscribed(true);
      try {
        localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify({ notify_articles: true, notify_prayer: true }));
      } catch {}
    } catch (err) {
      console.error("[Quick Subscribe] Error:", err);
    } finally {
      setSubscribing(false);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem("musi_notif_prompt_dismissed", "true");
    } catch {}
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary-soft/40 via-card to-card p-4 shadow-card">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <BellRing className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-ink">
              Aktifkan Pengingat Sholat Kairo &amp; Warta Baru
            </h4>
            <p className="text-xs text-ink-muted">
              Dapatkan getaran masuk waktu sholat 5 waktu di Kairo dan info beasiswa/kajian penting langsung di perangkat Anda.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={handleDismiss}
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:bg-surface-muted"
          >
            Nanti Saja
          </button>
          <button
            type="button"
            disabled={subscribing}
            onClick={handleQuickSubscribe}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            {subscribing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>Aktifkan Sekarang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
