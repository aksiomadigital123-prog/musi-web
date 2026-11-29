"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Play, RefreshCw, Sparkles } from "lucide-react";
import { MascotLoader } from "@/components/ui/MascotLoader";
import type { MascotSize } from "@/components/ui/Mascot";

export default function PreviewLoaderPage() {
  const [key, setKey] = useState(0);
  const [size, setSize] = useState<MascotSize>("lg");
  const [compact, setCompact] = useState(false);

  const handleRestart = () => {
    setKey((prev) => prev + 1);
  };

  return (
    <main className="min-h-screen bg-canvas px-4 py-12 text-ink">
      <div className="mx-auto max-w-2xl space-y-8">
        {/* Navigasi & Judul */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Lottie Mascot Preview</span>
          </span>
        </div>

        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Uji Pratinjau Animasi Lottie Maskot
          </h1>
          <p className="text-sm text-ink-muted">
            Memverifikasi pemutaran animasi tipografi dan maskot Musi Jurnal secara penuh, bebas dari freeze frame pertama.
          </p>
        </div>

        {/* Panel Kontrol Pengujian */}
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-border bg-card/70 p-4 shadow-sm backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
            <span>Ukuran:</span>
            {(["sm", "md", "lg", "xl"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  size === s
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border bg-surface-muted text-ink hover:bg-card"
                }`}
              >
                {s.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-border" />

          <button
            type="button"
            onClick={() => setCompact(!compact)}
            className={`rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
              compact
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-surface-muted text-ink hover:bg-card"
            }`}
          >
            {compact ? "Mode: Kompak (Aktif)" : "Mode: Standar"}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary-soft px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Mulai Ulang (Restart)</span>
          </button>
        </div>

        {/* Panggung Animasi Utama */}
        <div className="flex min-h-[380px] items-center justify-center rounded-3xl border border-border bg-card/90 p-8 shadow-card backdrop-blur-md">
          <MascotLoader
            key={key}
            size={size}
            compact={compact}
            text={
              compact
                ? "Menyiapkan kabar Masisir (Mode Kompak)..."
                : "Menyiapkan kabar Masisir..."
            }
          />
        </div>

        {/* Informasi Diagnostik */}
        <div className="rounded-2xl border border-border bg-surface-muted/60 p-4 text-xs text-ink-muted">
          <div className="flex items-center gap-2 font-semibold text-ink">
            <Play className="h-3.5 w-3.5 text-primary" />
            <span>Catatan Teknis Implementasi:</span>
          </div>
          <ul className="mt-2 list-inside list-disc space-y-1 text-[11px] leading-relaxed">
            <li>Aset gambar maskot (<code className="rounded bg-card px-1 py-0.5">asset_2</code> s.d. <code className="rounded bg-card px-1 py-0.5">asset_7</code>) di-embed langsung sebagai data URI statis di dalam JSON.</li>
            <li>Komponen di-load secara dinamis dengan opsi <code className="rounded bg-card px-1 py-0.5">ssr: false</code> untuk mengeliminasi hydration mismatch.</li>
            <li>Kontrol <code className="rounded bg-card px-1 py-0.5">lottieRef.current?.play()</code> dijalankan seketika pada siklus mount untuk memastikan pemutaran berlanjut otomatis.</li>
            <li>CSS <code className="rounded bg-card px-1 py-0.5">prefers-reduced-motion</code> telah dikonfigurasi untuk mengecualikan kontainer Lottie.</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
