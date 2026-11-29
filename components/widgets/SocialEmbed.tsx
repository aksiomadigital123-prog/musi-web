import { ExternalLink, Film, PlayCircle } from "lucide-react";
import { parseSocialEmbed } from "@/lib/utils";

interface SocialEmbedProps {
  instagramUrl: string;
  tiktokUrl: string;
}

export function SocialEmbed({ instagramUrl, tiktokUrl }: SocialEmbedProps) {
  const ig = parseSocialEmbed(instagramUrl, "instagram");
  const tt = parseSocialEmbed(tiktokUrl, "tiktok");

  return (
    <section className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Jejak Visual di Media Sosial
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Cuplikan liputan lapangan, reels berita Kairo, dan konten pendek
            Musi Jurnal.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Instagram Panel */}
        <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Film className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Instagram Reels & Feed
                </h3>
                <p className="text-xs text-ink-muted">{ig.handleOrCode}</p>
              </div>
            </div>
            <a
              href={ig.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
            >
              <span>Buka IG</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {ig.embedUrl ? (
            <div className="bg-surface-muted">
              <iframe
                src={ig.embedUrl}
                title="Sematan Instagram Musi Jurnal"
                className="h-[460px] w-full border-0"
                loading="lazy"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="flex flex-1 flex-col justify-between gap-5 p-6">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,140px)_minmax(0,1fr)]">
                <div className="overflow-hidden rounded-xl border border-border bg-surface-muted aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/hero-al-azhar.jpg"
                    alt="Liputan visual Instagram Musi Jurnal"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-base font-semibold text-ink">
                    Kanal Visual @musijurnal di Instagram
                  </p>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    Ikuti dokumentasi kegiatan warga KEMASS Mesir, infografis
                    jadwal kuliah Al-Azhar, serta potret kisah mahasiswa di
                    Kairo. Tempel tautan post atau reel spesifik di Pengaturan
                    CMS untuk menampilkan player interaktif langsung di sini.
                  </p>
                </div>
              </div>
              <a
                href={ig.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                <span>Kunjungi Profil Instagram</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}
        </article>

        {/* TikTok Panel */}
        <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-amber-900 dark:text-amber-300">
                <PlayCircle className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  TikTok Liputan Singkat
                </h3>
                <p className="text-xs text-ink-muted">{tt.handleOrCode}</p>
              </div>
            </div>
            <a
              href={tt.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
            >
              <span>Buka TikTok</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {tt.embedUrl ? (
            <div className="bg-surface-muted">
              <iframe
                src={tt.embedUrl}
                title="Sematan TikTok Musi Jurnal"
                className="h-[460px] w-full border-0"
                loading="lazy"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="flex flex-1 flex-col justify-between gap-5 p-6">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,140px)_minmax(0,1fr)]">
                <div className="overflow-hidden rounded-xl border border-border bg-surface-muted aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/report-cairo-study.jpg"
                    alt="Liputan pendek TikTok Musi Jurnal"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-base font-semibold text-ink">
                    Video Lapangan & Suara Warga di TikTok
                  </p>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    Wawancara singkat mahasiswa baru, ulasan kitab turots, dan
                    liputan kegiatan KEMASS hadir dalam format video vertikal.
                    Masukkan URL video TikTok melalui Dashboard CMS untuk
                    sematan langsung.
                  </p>
                </div>
              </div>
              <a
                href={tt.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border-strong bg-surface-muted px-4 text-sm font-medium text-ink hover:bg-border"
              >
                <span>Kunjungi Kanal TikTok</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
