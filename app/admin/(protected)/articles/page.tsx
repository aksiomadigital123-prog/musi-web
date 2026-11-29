import { ArticlesTable } from "@/components/admin/ArticlesTable";
import { getAllArticlesAdmin } from "@/lib/data/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kelola Artikel CMS",
};

export default async function AdminArticlesPage() {
  const articles = await getAllArticlesAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Manajemen Artikel Portal</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Kelola berita, liputan mendalam, esai turots, dan informasi resmi
          KEMASS Mesir.
        </p>
      </div>

      <ArticlesTable articles={articles} />
    </div>
  );
}
