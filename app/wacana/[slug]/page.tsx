import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ArticleBody } from "@/components/articles/ArticleBody";
import { ArticleReactions } from "@/components/articles/ArticleReactions";
import { AuthorBox } from "@/components/articles/AuthorBox";
import { BookmarkButton } from "@/components/articles/BookmarkButton";
import { ReadingProgressBar } from "@/components/articles/ReadingProgressBar";
import { ShareBar } from "@/components/articles/ShareBar";
import { CommentSection } from "@/components/articles/CommentSection";
import { ArticleCard } from "@/components/articles/ArticleCard";
import {
  getActiveBannerResult,
  getArticleBySlug,
  getArticleReactionSummary,
  getCommentsForArticle,
  getPublishedArticles,
} from "@/lib/data/repository";
import { formatTanggalIndo, getRubricLabel } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug, "wacana");
  if (!article) return { title: "Wacana Tidak Ditemukan" };
  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function WacanaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug, "wacana");
  if (!article) notFound();

  const cookieStore = await cookies();
  const readerFp = cookieStore.get("mj_reader_fp")?.value;

  const [midBannerResult, comments, related, reactionSummary] = await Promise.all([
    getActiveBannerResult("article_mid"),
    getCommentsForArticle(article.id, false),
    getPublishedArticles({ section: "wacana", limit: 4 }),
    getArticleReactionSummary(article.id, readerFp),
  ]);

  const relatedFiltered = related
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  return (
    <>
      <ReadingProgressBar />
      <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6">
        <Link
          href="/wacana"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Cerita & Wacana</span>
        </Link>
      </div>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="accent">{getRubricLabel(article.rubric)}</Badge>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted sm:text-sm">
            <Calendar className="h-4 w-4" />
            <time dateTime={article.published_at ?? article.created_at}>
              {formatTanggalIndo(article.published_at)}
            </time>
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted sm:text-sm">
            <Clock className="h-4 w-4 text-primary" />
            {article.reading_time_minutes} menit baca
          </span>
          <div className="ml-auto">
            <BookmarkButton article={article} variant="pill" />
          </div>
        </div>

        <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[2.5rem]">
          {article.title}
        </h1>

        <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
          {article.excerpt}
        </p>

        <AuthorBox
          name={article.author_display_name}
          affiliation={article.author_affiliation}
        />
      </header>

      {article.cover_image_url && (
        <figure className="my-8 overflow-hidden rounded-2xl border border-border bg-surface-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.cover_image_url}
            alt={article.title}
            className="aspect-[16/9] w-full object-cover"
          />
          {article.cover_caption && (
            <figcaption className="border-t border-border bg-card px-4 py-2.5 text-xs text-ink-muted">
              {article.cover_caption}
            </figcaption>
          )}
        </figure>
      )}

      <ArticleBody
        content={article.content}
        midBanner={midBannerResult.banner}
        midBannerError={midBannerResult.error}
      />

      <ArticleReactions
        articleId={article.id}
        initialSummary={reactionSummary}
      />

      <div className="mt-6">
        <ShareBar
          title={article.title}
          path={`/wacana/${article.slug}`}
          article={article}
        />
      </div>

      <CommentSection articleId={article.id} initialComments={comments} />

      {relatedFiltered.length > 0 && (
        <section className="mt-14 border-t border-border pt-10">
          <h2 className="mb-6 text-xl font-bold text-ink">
            Wacana & Opini Lainnya
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {relatedFiltered.map((item) => (
              <ArticleCard key={item.id} article={item} variant="compact" />
            ))}
          </div>
        </section>
      )}
      </article>
    </>
  );
}
