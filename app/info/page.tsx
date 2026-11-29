import Link from "next/link";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { Mascot } from "@/components/ui/Mascot";
import { BannerSlot } from "@/components/widgets/BannerSlot";
import {
  getActiveBannerResult,
  getPublishedArticles,
} from "@/lib/data/repository";
import type { ArticleRubric } from "@/types/database.types";

export const metadata = {
  title: "Musi Info — Direktori Masisir",
  description:
    "Direktori beasiswa, lomba karya ilmiah, prosedur akademik Al-Azhar, dan panduan hidup mahasiswa Indonesia di Kairo.",
};

const INFO_FILTER_ITEMS: { key?: ArticleRubric; label: string; href: string }[] = [
  { label: "Semua", href: "/info" },
  { key: "beasiswa", label: "Beasiswa", href: "/info?kategori=beasiswa" },
  { key: "lomba", label: "Lomba", href: "/info?kategori=lomba" },
  {
    key: "akademik",
    label: "Akademik Al-Azhar",
    href: "/info?kategori=akademik",
  },
  {
    key: "panduan",
    label: "Panduan Masisir",
    href: "/info?kategori=panduan",
  },
];

export default async function InfoIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const { kategori } = await searchParams;
  const activeCategory: ArticleRubric | undefined =
    kategori === "beasiswa" ||
    kategori === "lomba" ||
    kategori === "akademik" ||
    kategori === "panduan"
      ? kategori
      : undefined;

  const [articles, infoTopResult] = await Promise.all([
    getPublishedArticles({ section: "info", rubric: activeCategory }),
    getActiveBannerResult("info_top"),
  ]);

  return (
    <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <BannerSlot
          banner={infoTopResult.banner}
          slot="info_top"
          errorMessage={infoTopResult.error}
          compact
        />
      </div>

      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-4">
          <Mascot
            expression="determined-book-carrier"
            size="md"
            interactive
            alt="Maskot Musi Jurnal membawa panduan direktori informasi Masisir"
            className="hidden sm:inline-flex"
          />
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Direktori Musi Info
            </h1>
            <p className="max-w-2xl text-sm text-ink-muted sm:text-base">
              Himpunan informasi beasiswa, kompetisi akademik, alur administrasi
              Al-Azhar, dan panduan hidup praktis bagi Masisir di Mesir.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {INFO_FILTER_ITEMS.map((item) => {
            const isActive = item.key === activeCategory;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-ink hover:bg-surface-muted"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-ink-muted">
          Belum ada entri direktori untuk kategori ini.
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
