"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronDown, Clock, MapPin, MoonStar, RefreshCw } from "lucide-react";
import { Mascot } from "@/components/ui/Mascot";
import {
  CAIRO_COORDS,
  PRAYER_CACHE_KEY,
  computeCairoFallbackPrayerData,
  getCairoClock,
  getPrayerState,
  parseAladhanPayload,
  type CairoPrayerData,
} from "@/lib/prayer-times";
import { cn } from "@/lib/utils";

const ALADHAN_CAIRO_ENDPOINT = `https://api.aladhan.com/v1/timings?latitude=${CAIRO_COORDS.latitude}&longitude=${CAIRO_COORDS.longitude}&method=${CAIRO_COORDS.method}`;
export const CAIRO_DATE_UPDATED_EVENT = "musi:cairo-date-updated";

let inflightCairoFetch: Promise<CairoPrayerData | null> | null = null;

async function fetchCairoAladhanDeduplicated(): Promise<CairoPrayerData | null> {
  if (inflightCairoFetch) {
    return inflightCairoFetch;
  }

  inflightCairoFetch = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    try {
      const res = await fetch(ALADHAN_CAIRO_ENDPOINT, {
        signal: controller.signal,
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json: unknown = await res.json();
      const parsed = parseAladhanPayload(json, new Date());
      if (parsed && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(PRAYER_CACHE_KEY, JSON.stringify(parsed));
          window.dispatchEvent(
            new CustomEvent(CAIRO_DATE_UPDATED_EVENT, { detail: parsed })
          );
        } catch {
          // Storage penuh/diblokir
        }
      }
      return parsed;
    } finally {
      clearTimeout(timeout);
      inflightCairoFetch = null;
    }
  })();

  return inflightCairoFetch;
}

interface PrayerTimeWidgetProps {
  variant?: "utility" | "compact" | "default";
}

export function PrayerTimeWidget({
  variant = "default",
}: PrayerTimeWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeHoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [prayerData, setPrayerData] = useState<CairoPrayerData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hoverOpen, setHoverOpen] = useState(false);
  const [clickOpen, setClickOpen] = useState(false);

  const isOpen = hoverOpen || clickOpen;

  const fetchCairoTimings = useCallback(async (forceRefresh = false) => {
    const currentNow = new Date();
    const { dateKey } = getCairoClock(currentNow);

    if (!forceRefresh && typeof window !== "undefined") {
      try {
        const cachedRaw = window.localStorage.getItem(PRAYER_CACHE_KEY);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw) as CairoPrayerData;
          if (
            parsed?.dateKey === dateKey &&
            parsed?.source === "aladhan" &&
            parsed?.timings?.Fajr
          ) {
            setPrayerData(parsed);
            return;
          }
        }
      } catch {
        // Abaikan cache korup
      }
    }

    setIsRefreshing(true);
    try {
      const parsed = await fetchCairoAladhanDeduplicated();
      if (parsed) {
        setPrayerData(parsed);
      }
    } catch {
      // Tetap gunakan fallback hisab EGAS lokal
      setPrayerData((prev) => prev ?? computeCairoFallbackPrayerData(new Date()));
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    const initialNow = new Date();
    setNow(initialNow);
    setPrayerData(computeCairoFallbackPrayerData(initialNow));
    void fetchCairoTimings(false);
  }, [fetchCairoTimings]);

  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      const tick = new Date();
      setNow(tick);
      const { dateKey } = getCairoClock(tick);
      setPrayerData((prev) => {
        if (!prev) return computeCairoFallbackPrayerData(tick);
        if (prev.dateKey !== dateKey) {
          void fetchCairoTimings(false);
          return computeCairoFallbackPrayerData(tick);
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [mounted, fetchCairoTimings]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setClickOpen(false);
        setHoverOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setClickOpen(false);
        setHoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const prayerState = useMemo(() => {
    if (!prayerData || !now) return null;
    return getPrayerState(prayerData, now);
  }, [prayerData, now]);

  const handleMouseEnter = () => {
    if (closeHoverTimerRef.current) {
      clearTimeout(closeHoverTimerRef.current);
      closeHoverTimerRef.current = null;
    }
    setHoverOpen(true);
  };

  const handleMouseLeave = () => {
    if (closeHoverTimerRef.current) {
      clearTimeout(closeHoverTimerRef.current);
    }
    closeHoverTimerRef.current = setTimeout(() => {
      setHoverOpen(false);
    }, 160);
  };

  const isUtility = variant === "utility";
  const isCompact = variant === "compact";

  return (
    <div
      ref={containerRef}
      className="relative shrink-0"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={() => setClickOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={
          prayerState
            ? `Waktu sholat Kairo berikutnya ${prayerState.nextPrayer.label} dalam ${prayerState.countdownLabel}`
            : "Jadwal waktu sholat Kairo dan kalender Hijriah"
        }
        className={cn(
          "inline-flex shrink-0 items-center whitespace-nowrap border font-medium transition-[background-color,border-color,color] duration-150",
          isUtility
            ? "h-7 gap-1.5 rounded-md px-2.5 text-[11px]"
            : isCompact
            ? "h-9 gap-1 rounded-lg px-2 text-[11px] sm:h-10 sm:gap-1.5 sm:px-2.5 sm:text-xs"
            : "h-10 gap-1.5 rounded-lg px-2.5 text-xs sm:gap-2 sm:px-3",
          isOpen
            ? "border-primary/45 bg-primary-soft text-primary"
            : "border-border bg-card text-ink hover:border-border-strong hover:bg-surface-muted"
        )}
      >
        <MoonStar
          className={cn(
            "shrink-0 text-primary",
            isUtility ? "h-3.5 w-3.5" : "h-3.5 w-3.5 sm:h-4 sm:w-4"
          )}
        />
        {mounted && prayerState ? (
          <span className="flex items-center gap-1 whitespace-nowrap sm:gap-1.5">
            <span className="font-semibold text-ink">
              {prayerState.nextPrayer.label}
            </span>
            <span
              className="hidden text-ink-muted sm:inline"
              aria-hidden="true"
            >
              •
            </span>
            <span
              className={cn(
                "font-mono font-semibold tabular-nums text-primary",
                isUtility ? "text-[11px]" : "text-[11px] sm:text-xs"
              )}
            >
              -{prayerState.countdownLabel}
            </span>
          </span>
        ) : (
          <span className="whitespace-nowrap font-medium text-ink-muted">
            Kairo • Sholat
          </span>
        )}
        <ChevronDown
          className={cn(
            "hidden text-ink-muted transition-transform duration-150 sm:inline",
            isUtility ? "h-3 w-3" : "h-3.5 w-3.5",
            isOpen && "rotate-180 text-primary"
          )}
        />
      </button>

      {isOpen && prayerData && prayerState && (
        <div
          role="dialog"
          aria-label="Jadwal Waktu Sholat & Kalender Hijriah Kairo"
          className={cn(
            "animate-drawer-slide-down fixed inset-x-3 top-[68px] z-50 rounded-2xl border border-border-strong bg-card p-4 shadow-float sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:w-[21.5rem]",
            isUtility ? "sm:mt-1.5" : "sm:mt-2"
          )}
        >
          {/* Header dengan Maskot & Tanggal Hijriah/Masehi */}
          <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                <MapPin className="h-3 w-3" />
                <span>Kairo, Mesir (EGAS)</span>
              </div>
              <p className="text-sm font-bold text-ink">
                {prayerData.hijriLabel}
              </p>
              <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                <CalendarDays className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span className="truncate">{prayerData.gregorianLabel}</span>
              </p>
            </div>

            <div className="shrink-0">
              <Mascot
                expression="happy-waving"
                size={46}
                interactive
                alt="Maskot Musi Jurnal menyapa waktu sholat Kairo"
              />
            </div>
          </div>

          {/* Highlight Sholat Berikutnya */}
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary-soft/65 px-3 py-2.5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                Sholat Berikutnya
              </p>
              <p className="text-sm font-bold text-ink">
                {prayerState.nextPrayer.label}{" "}
                <span className="font-mono text-xs font-semibold text-ink-muted">
                  ({prayerState.nextPrayer.time})
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-medium text-ink-muted">
                Hitung mundur
              </p>
              <p className="font-mono text-base font-bold tabular-nums text-primary">
                {prayerState.countdownLabel}
              </p>
            </div>
          </div>

          {/* Daftar 6 Waktu Harian */}
          <ul className="mt-3 space-y-1" aria-label="Jadwal sholat hari ini">
            {prayerState.schedule.map((item) => {
              const isCurrent = item.key === prayerState.currentPrayer;
              const isNext = item.key === prayerState.nextPrayer.key;

              return (
                <li
                  key={item.key}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors",
                    isCurrent
                      ? "border border-primary/35 bg-primary-soft/80 font-semibold text-ink"
                      : isNext
                      ? "border border-accent/40 bg-accent-soft/55 text-ink"
                      : "text-ink hover:bg-surface-muted/70"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        isCurrent
                          ? "bg-primary ring-4 ring-primary/20"
                          : isNext
                          ? "bg-accent"
                          : "bg-border-strong"
                      )}
                    />
                    <span
                      className={cn(
                        !item.isFard && "text-xs text-ink-muted"
                      )}
                    >
                      {item.label}
                    </span>
                    {isCurrent && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                        Aktif
                      </span>
                    )}
                    {!isCurrent && isNext && (
                      <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">
                        Berikutnya
                      </span>
                    )}
                  </div>
                  <span
                    className={cn(
                      "font-mono text-sm tabular-nums",
                      isCurrent
                        ? "font-bold text-primary"
                        : !item.isFard
                        ? "text-xs text-ink-muted"
                        : "font-medium text-ink"
                    )}
                  >
                    {item.time}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Footer sumber data */}
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5 text-[11px] text-ink-muted">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-primary" />
              {prayerData.source === "aladhan"
                ? "Aladhan API • EGAS M5"
                : "Hisab Offline • EGAS M5"}
            </span>
            <button
              type="button"
              disabled={isRefreshing}
              onClick={() => void fetchCairoTimings(true)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold text-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
            >
              <RefreshCw
                className={cn("h-3 w-3", isRefreshing && "animate-spin")}
              />
              <span>{isRefreshing ? "Memuat..." : "Segarkan"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
