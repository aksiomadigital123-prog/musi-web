import { notFound, redirect } from "next/navigation";
import { ArticleEditorForm } from "@/components/admin/ArticleEditorForm";
import {
  getArticleByIdAdmin,
  getCurrentEditorialUser,
} from "@/lib/data/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sunting Artikel",
};

export default async function AdminEditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getCurrentEditorialUser();
  if (!actor) redirect("/admin/login");

  const { id } = await params;
  const article = await getArticleByIdAdmin(id);
  if (!article) {
    notFound();
  }

  return <ArticleEditorForm actor={actor} initialArticle={article} />;
}
