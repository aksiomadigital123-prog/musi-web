import Link from "next/link";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { getPublishedArticles } from "@/lib/data/repository";
import type { ArticleRubric } from "@/types/database.types";

export const metadata = {
  title: "Kabar KEMASS",
  description:
    "Berita terbaru dan liputan mendalam seputar mahasiswa Sumatera Selatan di Mesir.",
};

export default async function KabarIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ rubrik?: string }>;
}) {
  const { rubrik } = await searchParams;
  const activeRubric: ArticleRubric | undefined =
    rubrik === "news" || rubrik === "report" ? rubrik : undefined;

  const articles = await getPublishedArticles({
    section: "kabar",
    rubric: activeRubric,
  });

  return (
    <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Kabar KEMASS
          </h1>
          <p className="max-w-2xl text-sm text-ink-muted sm:text-base">
            Warta harian dan laporan investigatif komunitas mahasiswa Sumatera
            Selatan di Kairo dan sekitarnya.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/kabar"
            className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
              !activeRubric
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-ink hover:bg-surface-muted"
            }`}
          >
            Semua Kabar
          </Link>
          <Link
            href="/kabar?rubrik=news"
            className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
              activeRubric === "news"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-ink hover:bg-surface-muted"
            }`}
          >
            Musi News
          </Link>
          <Link
            href="/kabar?rubrik=report"
            className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
              activeRubric === "report"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-ink hover:bg-surface-muted"
            }`}
          >
            Musi Report
          </Link>
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-ink-muted">
          Belum ada warta terbit untuk filter ini.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
