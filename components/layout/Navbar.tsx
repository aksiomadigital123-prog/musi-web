"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  CalendarDays,
  ChevronDown,
  ExternalLink,
  Menu,
  Search,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { SearchModal } from "@/components/layout/SearchModal";
import {
  CAIRO_DATE_UPDATED_EVENT,
  PrayerTimeWidget,
} from "@/components/widgets/PrayerTimeWidget";
import { useBookmarks } from "@/lib/hooks/useBookmarks";
import {
  PRAYER_CACHE_KEY,
  getCairoClock,
  getFallbackHijriDate,
  type CairoPrayerData,
} from "@/lib/prayer-times";
import { cn } from "@/lib/utils";

interface NavbarProps {
  musiArchiveUrl: string;
}

interface NavDropdownItem {
  label: string;
  description: string;
  href: string;
}

const KABAR_ITEMS: NavDropdownItem[] = [
  {
    label: "Musi News",
    description: "Warta cepat agenda, organisasi, dan pengumuman warga KEMASS.",
    href: "/kabar?rubrik=news",
  },
  {
    label: "Musi Report",
    description: "Liputan mendalam peristiwa mahasiswa Indonesia di Mesir.",
    href: "/kabar?rubrik=report",
  },
];

const WACANA_ITEMS: NavDropdownItem[] = [
  {
    label: "Musi Feature",
    description: "Kisah humanis, profil tokoh, dan potret keseharian Masisir.",
    href: "/wacana?rubrik=feature",
  },
  {
    label: "Musi Opinion",
    description: "Esai gagasan, kajian kitab turots, dan refleksi ilmiah.",
    href: "/wacana?rubrik=opinion",
  },
];

const LAYANAN_ITEMS: NavDropdownItem[] = [
  {
    label: "Kirim Tulisan",
    description: "Kirim naskah opini, feature, atau liputan Anda ke meja redaksi.",
    href: "/layanan/kirim-tulisan",
  },
  {
    label: "Pengaduan Masalah",
    description: "Sampaikan kendala akademik, hunian, atau darurat dengan nomor tiket.",
    href: "/layanan/pengaduan",
  },
];

function readCairoDisplayDate(now: Date = new Date()): {
  gregorian: string;
  hijri: string;
} {
  const clock = getCairoClock(now);
  let hijri = getFallbackHijriDate(now);

  if (typeof window !== "undefined") {
    try {
      const cachedRaw = window.localStorage.getItem(PRAYER_CACHE_KEY);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw) as CairoPrayerData;
        if (parsed?.dateKey === clock.dateKey && parsed?.hijriLabel) {
          hijri = parsed.hijriLabel;
        }
      }
    } catch {
      // Abaikan bila localStorage tidak dapat dibaca
    }
  }

  return {
    gregorian: clock.gregorianLabel,
    hijri,
  };
}

export function Navbar({ musiArchiveUrl }: NavbarProps) {
  const pathname = usePathname();
  const { count: bookmarkCount, isLoaded: bookmarksLoaded } = useBookmarks();
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerRendered, setDrawerRendered] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [openDesktopMenu, setOpenDesktopMenu] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [cairoDate, setCairoDate] = useState<{
    gregorian: string;
    hijri: string;
  } | null>(null);

  useEffect(() => {
    setDrawerOpen(false);
    setOpenDesktopMenu(null);
  }, [pathname]);

  useEffect(() => {
    setCairoDate(readCairoDisplayDate());

    const handleDateUpdate = (event: Event) => {
      const detail = (event as CustomEvent<CairoPrayerData | undefined>).detail;
      if (detail?.gregorianLabel && detail?.hijriLabel) {
        setCairoDate({
          gregorian: detail.gregorianLabel,
          hijri: detail.hijriLabel,
        });
      } else {
        setCairoDate(readCairoDisplayDate());
      }
    };

    const refreshInterval = setInterval(() => {
      setCairoDate(readCairoDisplayDate());
    }, 60_000);

    window.addEventListener(CAIRO_DATE_UPDATED_EVENT, handleDateUpdate);
    return () => {
      clearInterval(refreshInterval);
      window.removeEventListener(CAIRO_DATE_UPDATED_EVENT, handleDateUpdate);
    };
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      setDrawerRendered(true);
      const raf = requestAnimationFrame(() => {
        setDrawerVisible(true);
      });
      return () => cancelAnimationFrame(raf);
    } else {
      setDrawerVisible(false);
      const timer = setTimeout(() => {
        setDrawerRendered(false);
      }, 240);
      return () => clearTimeout(timer);
    }
  }, [drawerOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setOpenDesktopMenu(null);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // Jangan tampilkan header publik saat berada di dalam Dashboard CMS /admin
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* Tier 1: Top Utility Bar (Desktop >= lg, tinggi 36px) */}
      <div className="relative z-50 hidden border-b border-border bg-surface-muted/45 text-xs lg:block">
        <div className="mx-auto flex h-9 max-w-container items-center justify-between gap-4 px-6 lg:px-8">
          {/* Sisi Kiri: Penanggalan Masehi & Hijriah Kairo + Sambutan Redaksi */}
          <div className="flex min-w-0 items-center gap-2 text-ink-muted">
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-primary" />
            {cairoDate ? (
              <p className="flex min-w-0 items-center gap-2 whitespace-nowrap">
                <span className="font-medium text-ink">
                  {cairoDate.gregorian}
                </span>
                <span aria-hidden="true" className="text-border-strong">
                  •
                </span>
                <span className="font-medium text-primary">
                  {cairoDate.hijri}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden text-border-strong xl:inline"
                >
                  |
                </span>
                <span className="hidden truncate xl:inline">
                  Kairo, Mesir — Divisi Jurnalistik KEMASS
                </span>
              </p>
            ) : (
              <p className="truncate whitespace-nowrap">
                Kairo, Mesir • Divisi Jurnalistik KEMASS
              </p>
            )}
          </div>

          {/* Sisi Kanan: Waktu Sholat Kairo, Notifikasi Web, Pintasan Bookmark, & Toggle Tema */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <PrayerTimeWidget variant="utility" />
            <NotificationBell />

            <Link
              href="/bookmark"
              aria-label={
                bookmarksLoaded && bookmarkCount > 0
                  ? `Buka artikel tersimpan (${bookmarkCount} artikel)`
                  : "Buka artikel tersimpan"
              }
              title="Artikel Tersimpan & Baca Offline"
              className={cn(
                "inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-[11px] font-medium transition-[background-color,border-color,color] duration-150",
                pathname?.startsWith("/bookmark")
                  ? "border-primary/45 bg-primary-soft text-primary"
                  : "border-border/80 bg-card/85 text-ink-muted hover:border-border-strong hover:bg-surface-muted hover:text-ink"
              )}
            >
              <Bookmark className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span>Tersimpan</span>
              {bookmarksLoaded && bookmarkCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground">
                  {bookmarkCount > 99 ? "99+" : bookmarkCount}
                </span>
              )}
            </Link>

            <ThemeToggle size="sm" />
          </div>
        </div>
      </div>

      {/* Tier 2: Main Navigation Bar (Sticky, tinggi 64px) */}
      <header className="sticky top-0 z-40 border-b border-border bg-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-container items-center justify-between gap-3 px-3 sm:px-6 lg:gap-6 lg:px-8">
          {/* Sisi Kiri: Logo Resmi Musi Jurnal */}
          <Link
            href="/"
            aria-label="Beranda Musi Jurnal"
            className="flex shrink-0 items-center gap-2 rounded-lg py-1 sm:gap-2.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-icon.svg"
              alt="Ikon Musi Jurnal"
              width={36}
              height={36}
              className="h-8 w-8 shrink-0 object-contain sm:h-9 sm:w-9"
            />
            <Image
              src="/logo-footer.png"
              alt="Musi Jurnal"
              width={200}
              height={54}
              className="h-7 sm:h-8 md:h-9 w-auto object-contain"
              priority
            />
          </Link>

          {/* Tengah: Navigasi Utama Desktop (>= lg) */}
          <nav
            aria-label="Navigasi utama"
            className="hidden min-w-0 items-center justify-center gap-1.5 lg:flex xl:gap-2"
          >
            <Link
              href="/"
              className={cn(
                "shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-[background-color,color] duration-150 xl:px-3 xl:text-sm",
                pathname === "/"
                  ? "bg-primary-soft text-primary"
                  : "text-ink hover:bg-surface-muted"
              )}
            >
              Beranda
            </Link>

            <DropdownNav
              id="kabar"
              label="Kabar KEMASS"
              active={pathname?.startsWith("/kabar") ?? false}
              items={KABAR_ITEMS}
              openId={openDesktopMenu}
              setOpenId={setOpenDesktopMenu}
            />

            <DropdownNav
              id="wacana"
              label="Cerita & Wacana"
              active={pathname?.startsWith("/wacana") ?? false}
              items={WACANA_ITEMS}
              openId={openDesktopMenu}
              setOpenId={setOpenDesktopMenu}
            />

            <Link
              href="/info"
              className={cn(
                "shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-[background-color,color] duration-150 xl:px-3 xl:text-sm",
                pathname?.startsWith("/info")
                  ? "bg-primary-soft text-primary"
                  : "text-ink hover:bg-surface-muted"
              )}
            >
              Musi Info
            </Link>

            <DropdownNav
              id="layanan"
              label="Layanan Warga"
              active={pathname?.startsWith("/layanan") ?? false}
              items={LAYANAN_ITEMS}
              openId={openDesktopMenu}
              setOpenId={setOpenDesktopMenu}
            />

            <a
              href={musiArchiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-ink transition-[background-color,color] duration-150 hover:bg-surface-muted hover:text-primary xl:px-3 xl:text-sm"
            >
              <span>Musi Archive</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
            </a>
          </nav>

          {/* Sisi Kanan: Utilitas Mobile/Tablet (< lg) & Pencarian Cepat Desktop */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Widget Sholat Kompak khusus Mobile & Tablet (< lg) */}
            <div className="lg:hidden">
              <PrayerTimeWidget variant="compact" />
            </div>

            {/* Tombol Pencarian Cepat: Ikon ringkas di mobile..lg, melebar di xl */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buka pencarian artikel"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-border bg-card p-2 text-sm text-ink-muted transition-[background-color,border-color,color] duration-150 hover:border-border-strong hover:bg-surface-muted hover:text-ink sm:h-10 sm:w-10 sm:p-2.5 xl:h-10 xl:w-auto xl:gap-2.5 xl:px-3.5"
            >
              <Search className="h-4 w-4 shrink-0 text-primary" />
              <span className="hidden items-center gap-2.5 whitespace-nowrap xl:flex">
                <span className="font-medium">Cari warta...</span>
                <kbd className="rounded border border-border bg-surface-muted px-1.5 py-0.5 font-sans text-[11px] font-medium text-ink-muted">
                  ⌘K
                </kbd>
              </span>
            </button>

            {/* Tombol Hamburger Drawer khusus Mobile & Tablet (< lg) */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={drawerOpen}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-ink hover:bg-surface-muted sm:h-10 sm:w-10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Drawer (Slide-Down Animation, < lg) */}
      {drawerRendered && (
        <div
          className={cn(
            "fixed inset-0 z-50 flex flex-col justify-start bg-black/60 backdrop-blur-sm transition-opacity duration-200 lg:hidden",
            drawerVisible ? "opacity-100" : "pointer-events-none opacity-0"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi seluler"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className={cn(
              "flex max-h-[88vh] w-full flex-col border-b border-border bg-canvas shadow-float transition-[transform,opacity] duration-300 ease-out",
              drawerVisible
                ? "translate-y-0 opacity-100"
                : "-translate-y-6 opacity-0"
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Drawer */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
              <div className="flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo-icon.svg"
                  alt="Ikon Musi Jurnal"
                  width={32}
                  height={32}
                  className="h-8 w-8 object-contain"
                />
                <div>
                  <span className="block text-sm font-semibold text-ink">
                    Navigasi &amp; Utilitas
                  </span>
                  {cairoDate && (
                    <span className="block text-[11px] text-ink-muted">
                      {cairoDate.gregorian} • {cairoDate.hijri}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-ink transition-colors duration-150 hover:bg-surface-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Daftar Menu Navigasi + Bookmark */}
            <nav className="flex-1 space-y-1 overflow-y-auto p-4">
              <Link
                href="/"
                className={cn(
                  "block rounded-lg px-3.5 py-2.5 text-sm font-medium",
                  pathname === "/"
                    ? "bg-primary-soft text-primary"
                    : "text-ink hover:bg-surface-muted"
                )}
              >
                Beranda
              </Link>

              <MobileAccordion
                id="kabar"
                label="Kabar KEMASS"
                items={KABAR_ITEMS}
                expanded={mobileExpanded}
                setExpanded={setMobileExpanded}
              />

              <MobileAccordion
                id="wacana"
                label="Cerita & Wacana"
                items={WACANA_ITEMS}
                expanded={mobileExpanded}
                setExpanded={setMobileExpanded}
              />

              <Link
                href="/info"
                className={cn(
                  "block rounded-lg px-3.5 py-2.5 text-sm font-medium",
                  pathname?.startsWith("/info")
                    ? "bg-primary-soft text-primary"
                    : "text-ink hover:bg-surface-muted"
                )}
              >
                Musi Info
              </Link>

              <MobileAccordion
                id="layanan"
                label="Layanan Warga"
                items={LAYANAN_ITEMS}
                expanded={mobileExpanded}
                setExpanded={setMobileExpanded}
              />

              <Link
                href="/bookmark"
                className={cn(
                  "flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium",
                  pathname?.startsWith("/bookmark")
                    ? "bg-primary-soft text-primary"
                    : "text-ink hover:bg-surface-muted"
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-primary" />
                  <span>Artikel Tersimpan</span>
                </span>
                {bookmarksLoaded && bookmarkCount > 0 && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                    {bookmarkCount}
                  </span>
                )}
              </Link>

              <a
                href={musiArchiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-ink hover:bg-surface-muted"
              >
                <span>Musi Archive</span>
                <ExternalLink className="h-4 w-4 text-ink-muted" />
              </a>
            </nav>

            {/* Pengaturan Tampilan & Akses Portal Redaksi */}
            <div className="space-y-3 border-t border-border bg-surface-muted/40 p-4">
              <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-semibold text-ink">
                    Tema Tampilan
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    Ganti mode baca terang atau gelap
                  </p>
                </div>
                <ThemeToggle size="md" />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-semibold text-ink">
                    Notifikasi Web
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    Waktu sholat Kairo &amp; warta baru
                  </p>
                </div>
                <NotificationBell />
              </div>

              <Link
                href="/admin"
                className="flex w-full items-center justify-center rounded-lg border border-border-strong bg-card px-4 py-2.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-muted"
              >
                Portal Redaksi (CMS)
              </Link>
            </div>
          </div>
        </div>
      )}

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function DropdownNav({
  id,
  label,
  active,
  items,
  openId,
  setOpenId,
}: {
  id: string;
  label: string;
  active: boolean;
  items: NavDropdownItem[];
  openId: string | null;
  setOpenId: (val: string | null) => void;
}) {
  const isOpen = openId === id;

  return (
    <div
      className="relative shrink-0"
      onMouseEnter={() => setOpenId(id)}
      onMouseLeave={() => setOpenId(null)}
    >
      <button
        type="button"
        onClick={() => setOpenId(isOpen ? null : id)}
        aria-expanded={isOpen}
        className={cn(
          "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-[background-color,color] duration-150 xl:px-3 xl:text-sm",
          active || isOpen
            ? "bg-primary-soft text-primary"
            : "text-ink hover:bg-surface-muted"
        )}
      >
        <span>{label}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 transition-transform duration-150",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div className="animate-drawer-slide-down absolute left-0 top-full w-72 pt-2">
          <div className="rounded-xl border border-border-strong bg-card p-2 shadow-float">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpenId(null)}
                className="block rounded-lg px-3 py-2.5 transition-[background-color] duration-150 hover:bg-surface-muted"
              >
                <div className="text-sm font-semibold text-ink">
                  {item.label}
                </div>
                <div className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  {item.description}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MobileAccordion({
  id,
  label,
  items,
  expanded,
  setExpanded,
}: {
  id: string;
  label: string;
  items: NavDropdownItem[];
  expanded: string | null;
  setExpanded: (val: string | null) => void;
}) {
  const isOpen = expanded === id;
  return (
    <div>
      <button
        type="button"
        onClick={() => setExpanded(isOpen ? null : id)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-ink hover:bg-surface-muted"
      >
        <span>{label}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-ink-muted transition-transform duration-150",
            isOpen && "rotate-180"
          )}
        />
      </button>
      {isOpen && (
        <div className="animate-drawer-slide-down ml-3 space-y-1 border-l border-border py-1 pl-3">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-md px-2.5 py-2 text-sm text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
