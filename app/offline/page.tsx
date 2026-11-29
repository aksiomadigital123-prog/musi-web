import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark, Home, WifiOff } from "lucide-react";
import { OfflineRetryButton } from "@/components/layout/OfflineRetryButton";
import { Mascot } from "@/components/ui/Mascot";

export const metadata: Metadata = {
  title: "Mode Offline",
  description:
    "Koneksi internet terputus. Buka artikel yang telah kamu simpan untuk tetap membaca offline di Musi Jurnal.",
};

export default function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-14 text-center">
      <Mascot
        expression="determined-book-carrier"
        size="xl"
        interactive
        alt="Maskot Musi Jurnal membawa buku bacaan saat perangkat offline"
      />

      <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300">
        <WifiOff className="h-3.5 w-3.5" />
        <span>Koneksi Internet Terputus</span>
      </div>

      <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Sedang Offline, Tetapi Bacaan Tersimpan Tetap Siap
      </h1>
      <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base">
        Halaman ini belum tersimpan di cache perangkat. Anda dapat membuka daftar
        artikel yang sudah di-bookmark untuk membacanya tanpa koneksi internet,
        atau coba muat ulang saat sinyal kembali stabil.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/bookmark"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Bookmark className="h-4 w-4" />
          <span>Buka Artikel Tersimpan</span>
        </Link>
        <OfflineRetryButton />
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-ink hover:bg-surface-muted"
        >
          <Home className="h-4 w-4" />
          <span>Beranda</span>
        </Link>
      </div>
    </div>
  );
}
