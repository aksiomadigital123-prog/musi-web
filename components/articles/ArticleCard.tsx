import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { BookmarkButton } from "@/components/articles/BookmarkButton";
import { Badge } from "@/components/ui/Badge";
import {
  formatTanggalIndo,
  getArticleHref,
  getRubricLabel,
} from "@/lib/utils";
import type { Article } from "@/types/database.types";

interface ArticleCardProps {
  article: Article;
  variant?: "default" | "compact";
}

export function ArticleCard({
  article,
  variant = "default",
}: ArticleCardProps) {
  const href = getArticleHref(article.section, article.slug);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/45 hover:shadow-lg">
      <Link
        href={href}
        className={`relative block w-full overflow-hidden bg-surface-muted ${
          variant === "compact" ? "aspect-[16/9]" : "aspect-[16/10]"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.cover_image_url || "/images/hero-al-azhar.jpg"}
          alt={article.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge
              variant={
                article.rubric === "opinion" || article.rubric === "beasiswa"
                  ? "accent"
                  : "primary"
              }
            >
              {getRubricLabel(article.rubric)}
            </Badge>
            <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
              <Clock className="h-3.5 w-3.5" />
              {article.reading_time_minutes} mnt
            </span>
          </div>

          <h3 className="text-lg font-bold leading-snug text-ink group-hover:text-primary">
            <Link href={href}>{article.title}</Link>
          </h3>

          <p className="line-clamp-3 text-sm leading-relaxed text-ink-muted">
            {article.excerpt}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-3 text-xs text-ink-muted">
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">
              {article.author_display_name}
            </p>
            <time dateTime={article.published_at ?? article.created_at}>
              {formatTanggalIndo(article.published_at)}
            </time>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <BookmarkButton article={article} variant="icon" />
            <Link
              href={href}
              aria-label={`Baca ${article.title}`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-muted text-ink group-hover:border-primary/40 group-hover:text-primary"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
