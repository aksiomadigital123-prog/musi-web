import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  formatTanggalIndo,
  getArticleHref,
  getRubricLabel,
} from "@/lib/utils";
import type { Article } from "@/types/database.types";

interface HeroBentoProps {
  lead: Article;
  secondary: Article[];
}

export function HeroBento({ lead, secondary }: HeroBentoProps) {
  return (
    <section className="mx-auto max-w-container px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* Main Lead Story */}
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/45 hover:shadow-lg">
          <Link
            href={getArticleHref(lead.section, lead.slug)}
            className="relative block aspect-[16/9] w-full overflow-hidden bg-surface-muted"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lead.cover_image_url || "/images/hero-al-azhar.jpg"}
              alt={lead.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2.5 sm:bottom-6 sm:left-6 sm:right-6">
              <Badge className="border-transparent bg-primary text-primary-foreground">
                {getRubricLabel(lead.rubric)}
              </Badge>
              <span className="rounded-md bg-slate-950/70 px-2.5 py-1 text-xs font-medium text-slate-100 backdrop-blur-sm">
                Liputan Utama
              </span>
            </div>
          </Link>

          <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                <time dateTime={lead.published_at ?? lead.created_at}>
                  {formatTanggalIndo(lead.published_at)}
                </time>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  {lead.reading_time_minutes} menit baca
                </span>
                <span className="font-medium text-ink">
                  {lead.author_display_name}
                </span>
              </div>

              <h1 className="text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl lg:text-[2rem]">
                <Link
                  href={getArticleHref(lead.section, lead.slug)}
                  className="hover:text-primary"
                >
                  {lead.title}
                </Link>
              </h1>

              <p className="max-w-prose text-sm leading-relaxed text-ink-muted sm:text-base">
                {lead.excerpt}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <Link
                href={getArticleHref(lead.section, lead.slug)}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity duration-150 hover:opacity-90"
              >
                <span>Baca liputan lengkap</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/kabar"
                className="text-sm font-medium text-ink-muted hover:text-primary"
              >
                Semua Kabar KEMASS
              </Link>
            </div>
          </div>
        </article>

        {/* Secondary Bento Column */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {secondary.slice(0, 3).map((item) => (
            <article
              key={item.id}
              className="group flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/45 hover:shadow-lg sm:p-5"
            >
              <div className="grid grid-cols-[minmax(0,1fr)_96px] items-start gap-4">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        item.rubric === "opinion" ? "accent" : "primary"
                      }
                    >
                      {getRubricLabel(item.rubric)}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      <Clock className="h-3 w-3" />
                      {item.reading_time_minutes} mnt
                    </span>
                  </div>

                  <h2 className="line-clamp-2 text-base font-bold leading-snug text-ink group-hover:text-primary sm:text-lg">
                    <Link href={getArticleHref(item.section, item.slug)}>
                      {item.title}
                    </Link>
                  </h2>

                  <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {item.excerpt}
                  </p>
                </div>

                <Link
                  href={getArticleHref(item.section, item.slug)}
                  className="block aspect-square w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-muted"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.cover_image_url || "/images/report-cairo-study.jpg"}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs text-ink-muted">
                <span className="truncate font-medium text-ink">
                  {item.author_display_name}
                </span>
                <time
                  dateTime={item.published_at ?? item.created_at}
                  className="shrink-0"
                >
                  {formatTanggalIndo(item.published_at)}
                </time>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
