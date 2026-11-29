import Link from "next/link";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { Mascot } from "@/components/ui/Mascot";
import { getPublishedArticles } from "@/lib/data/repository";
import type { ArticleRubric } from "@/types/database.types";

export const metadata = {
  title: "Cerita & Wacana",
  description:
    "Kumpulan esai opini, kajian keilmuan kitab turots, serta feature humanis pelajar di Mesir.",
};

export default async function WacanaIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ rubrik?: string }>;
}) {
  const { rubrik } = await searchParams;
  const activeRubric: ArticleRubric | undefined =
    rubrik === "feature" || rubrik === "opinion" ? rubrik : undefined;

  const articles = await getPublishedArticles({
    section: "wacana",
    rubric: activeRubric,
  });

  return (
    <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-4">
          <Mascot
            expression="inspired-idea"
            size="md"
            interactive
            alt="Maskot Musi Jurnal penuh inspirasi gagasan wacana"
            className="hidden sm:inline-flex"
          />
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Cerita & Wacana
            </h1>
            <p className="max-w-2xl text-sm text-ink-muted sm:text-base">
              Esai gagasan keislaman, ulasan teks Arab klasik turots, serta potret
              perjalanan intelektual warga KEMASS.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/wacana"
            className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
              !activeRubric
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-ink hover:bg-surface-muted"
            }`}
          >
            Semua Wacana
          </Link>
          <Link
            href="/wacana?rubrik=feature"
            className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
              activeRubric === "feature"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-ink hover:bg-surface-muted"
            }`}
          >
            Musi Feature
          </Link>
          <Link
            href="/wacana?rubrik=opinion"
            className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
              activeRubric === "opinion"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-ink hover:bg-surface-muted"
            }`}
          >
            Musi Opinion
          </Link>
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-ink-muted">
          Belum ada wacana terbit untuk kategori ini.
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
