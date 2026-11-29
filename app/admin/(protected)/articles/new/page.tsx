import { redirect } from "next/navigation";
import { ArticleEditorForm } from "@/components/admin/ArticleEditorForm";
import { getCurrentEditorialUser } from "@/lib/data/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tulis Artikel Baru",
};

export default async function AdminNewArticlePage() {
  const actor = await getCurrentEditorialUser();
  if (!actor) redirect("/admin/login");

  return <ArticleEditorForm actor={actor} />;
}
