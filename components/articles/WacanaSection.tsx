import Link from "next/link";
import { ArrowRight, BookOpenText, Clock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  formatTanggalIndo,
  getArticleHref,
  getRubricLabel,
} from "@/lib/utils";
import type { Article } from "@/types/database.types";

interface WacanaSectionProps {
  items: Article[];
}

export function WacanaSection({ items }: WacanaSectionProps) {
  if (items.length === 0) return null;

  const [featured, ...rest] = items;

  return (
    <section className="border-y border-border bg-surface-muted/45 py-12">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Wacana & Opini
            </h2>
            <p className="mt-1 text-sm text-ink-muted sm:text-base">
              Ruang esai keilmuan, catatan khazanah turots, dan potret humanis
              warga KEMASS di Mesir.
            </p>
          </div>
          <Link
            href="/wacana"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <span>Lihat semua wacana</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          {/* Magazine Feature Lead */}
          <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/45 hover:shadow-lg">
            <Link
              href={getArticleHref(featured.section, featured.slug)}
              className="relative block aspect-[16/9] overflow-hidden bg-surface-muted"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={featured.cover_image_url || "/images/wacana-turots.jpg"}
                alt={featured.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </Link>

            <div className="flex flex-1 flex-col justify-between gap-4 p-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="accent">
                    {getRubricLabel(featured.rubric)}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    {featured.reading_time_minutes} menit baca
                  </span>
                </div>

                <h3 className="text-2xl font-bold leading-snug text-ink group-hover:text-primary">
                  <Link href={getArticleHref(featured.section, featured.slug)}>
                    {featured.title}
                  </Link>
                </h3>

                <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
                  {featured.excerpt}
                </p>

                {/* Preview kutipan turots Arab */}
                <div className="rounded-xl border border-border bg-surface-muted/75 px-4 py-3">
                  <p className="arabic-turots text-ink" lang="ar" dir="rtl">
                    طَلَبُ الْعِلْمِ وَحِفْظُ الْأَدَبِ مِفْتَاحُ الْبَرَكَةِ فِي الرِّحْلَةِ الْأَزْهَرِيَّةِ
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-ink-muted">
                <div>
                  <span className="font-semibold text-ink">
                    {featured.author_display_name}
                  </span>
                  <span className="block">{featured.author_affiliation}</span>
                </div>
                <time dateTime={featured.published_at ?? featured.created_at}>
                  {formatTanggalIndo(featured.published_at)}
                </time>
              </div>
            </div>
          </article>

          {/* Magazine Editorial List */}
          <div className="flex flex-col gap-4">
            {rest.slice(0, 3).map((item) => (
              <article
                key={item.id}
                className="group flex flex-1 flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/45 hover:shadow-lg"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge
                      variant={
                        item.rubric === "opinion" ? "accent" : "primary"
                      }
                    >
                      {getRubricLabel(item.rubric)}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      <BookOpenText className="h-3.5 w-3.5 text-primary" />
                      {item.reading_time_minutes} mnt baca
                    </span>
                  </div>

                  <h3 className="text-lg font-bold leading-snug text-ink group-hover:text-primary">
                    <Link href={getArticleHref(item.section, item.slug)}>
                      {item.title}
                    </Link>
                  </h3>

                  <p className="line-clamp-2 text-sm leading-relaxed text-ink-muted">
                    {item.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-ink-muted">
                  <span className="font-semibold text-ink">
                    {item.author_display_name}
                  </span>
                  <time dateTime={item.published_at ?? item.created_at}>
                    {formatTanggalIndo(item.published_at)}
                  </time>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
