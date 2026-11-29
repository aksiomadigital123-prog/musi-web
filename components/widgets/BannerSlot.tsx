"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ImageOff, Megaphone } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Banner, BannerSlot as BannerSlotType } from "@/types/database.types";

interface BannerSlotProps {
  banner?: Banner | null;
  slot?: BannerSlotType;
  compact?: boolean;
  errorMessage?: string | null;
}

const SLOT_DESCRIPTIONS: Record<BannerSlotType, string> = {
  hero_bottom: "Slot Hero Bottom (hero_bottom)",
  article_mid: "Slot In-Feed Artikel (article_mid)",
  info_top: "Slot Atas Direktori Info (info_top)",
};

export function BannerSlot({
  banner,
  slot,
  compact = false,
  errorMessage = null,
}: BannerSlotProps) {
  const [clientBanner, setClientBanner] = useState<Banner | null>(null);
  const [clientFetchError, setClientFetchError] = useState<string | null>(null);
  const [imgBroken, setImgBroken] = useState(false);

  const shouldClientFetch = banner === undefined && Boolean(slot);

  useEffect(() => {
    if (!shouldClientFetch || !slot) return;

    let cancelled = false;

    async function loadBannerFromSupabase() {
      const supabase = createClient();
      if (!supabase) {
        if (!cancelled) {
          setClientFetchError("Koneksi Supabase client belum dikonfigurasi.");
        }
        return;
      }

      try {
        const { data, error } = await supabase
          .from("banners")
          .select("*")
          .eq("slot", slot)
          .eq("is_active", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) {
          console.error(
            `[BannerSlot][Supabase] Gagal memuat banner untuk slot "${slot}":`,
            {
              code: error.code,
              message: error.message,
              details: error.details,
              hint: error.hint,
            }
          );
          if (!cancelled) {
            setClientFetchError(error.message);
            setClientBanner(null);
          }
          return;
        }

        if (!cancelled) {
          setClientBanner((data as Banner | null) ?? null);
          setClientFetchError(null);
        }
      } catch (err) {
        console.error(
          `[BannerSlot][Supabase] Exception saat fetch banner slot "${slot}":`,
          err
        );
        if (!cancelled) {
          setClientFetchError("Gagal menghubungi layanan Supabase.");
          setClientBanner(null);
        }
      }
    }

    void loadBannerFromSupabase();
    return () => {
      cancelled = true;
    };
  }, [shouldClientFetch, slot]);

  const resolvedBanner = banner !== undefined ? banner : clientBanner;
  const resolvedError = errorMessage || clientFetchError;

  // Jangan pernah return null secara senyap: tampilkan visual placeholder cadangan yang proporsional
  if (!resolvedBanner || !resolvedBanner.is_active || resolvedError) {
    const slotLabel = slot
      ? SLOT_DESCRIPTIONS[slot]
      : "Slot Banner Portal Musi Jurnal";

    return (
      <div
        role="region"
        aria-label="Slot Banner Sponsor dan Pengumuman Musi Jurnal"
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border-strong bg-surface-muted/50 px-5 text-center ${
          compact
            ? "min-h-[124px] py-5 sm:min-h-[144px]"
            : "min-h-[156px] py-7 sm:min-h-[184px]"
        }`}
      >
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1 text-xs font-semibold text-ink-muted shadow-sm">
          <Megaphone className="h-3.5 w-3.5 text-primary" />
          <span>{slotLabel}</span>
        </div>
        <p className="text-sm font-bold text-ink sm:text-base">
          Slot Banner Sponsor / Pengumuman Musi Jurnal
        </p>
        <p className="max-w-xl text-xs leading-relaxed text-ink-muted">
          {resolvedError
            ? "Menunggu sambungan tabel banner Supabase atau pengaktifan materi promosi melalui Dashboard CMS."
            : "Belum ada materi banner aktif di slot ini. Aktifkan atau tambahkan banner lewat menu Banner & Medsos di Dashboard Redaksi."}
        </p>
      </div>
    );
  }

  const isExternal = resolvedBanner.target_url.startsWith("http");

  const innerContent = (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-[border-color,transform] duration-200 hover:border-primary/45 ${
        compact ? "p-4 sm:p-5" : "p-5 sm:p-7"
      }`}
    >
      <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-2.5 py-1 text-xs font-semibold text-amber-900 dark:text-amber-300">
            <Megaphone className="h-3.5 w-3.5" />
            <span>Warta Redaksi</span>
          </div>
          <h3
            className={`font-bold tracking-tight text-ink group-hover:text-primary ${
              compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
            }`}
          >
            {resolvedBanner.title}
          </h3>
          {resolvedBanner.subtitle && (
            <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
              {resolvedBanner.subtitle}
            </p>
          )}
          <div className="pt-1">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              <span>Buka tautan</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-border bg-surface-muted aspect-[16/7]">
          {!imgBroken && resolvedBanner.image_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={resolvedBanner.image_url}
              alt={resolvedBanner.title}
              onError={() => setImgBroken(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-3 text-center text-xs text-ink-muted">
              <ImageOff className="h-5 w-5 text-primary/70" />
              <span>Visual banner tidak tersedia</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (isExternal) {
    return (
      <a
        href={resolvedBanner.target_url}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        {innerContent}
      </a>
    );
  }

  return (
    <Link href={resolvedBanner.target_url} className="block">
      {innerContent}
    </Link>
  );
}
