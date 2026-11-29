import { NextRequest, NextResponse } from "next/server";
import {
  getAllArticlesAdmin,
  getCurrentEditorialUser,
  saveArticleAdmin,
} from "@/lib/data/repository";
import type { ArticleRubric, ArticleStatus } from "@/types/database.types";

export async function GET() {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  const articles = await getAllArticlesAdmin();
  return NextResponse.json({ articles });
}

export async function POST(request: NextRequest) {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      title?: string;
      slug?: string;
      excerpt?: string;
      content?: string;
      rubric?: ArticleRubric;
      cover_image_url?: string | null;
      cover_caption?: string | null;
      author_display_name?: string;
      author_affiliation?: string;
      is_featured?: boolean;
      is_breaking?: boolean;
      status?: ArticleStatus;
    };

    if (!body.title || !body.excerpt || !body.content || !body.rubric) {
      return NextResponse.json(
        { error: "Judul, ringkasan, isi artikel, dan rubrik wajib diisi." },
        { status: 400 }
      );
    }

    const article = await saveArticleAdmin(
      {
        id: body.id,
        title: body.title,
        slug: body.slug,
        excerpt: body.excerpt,
        content: body.content,
        rubric: body.rubric,
        cover_image_url: body.cover_image_url,
        cover_caption: body.cover_caption,
        author_display_name: body.author_display_name ?? actor.full_name,
        author_affiliation: body.author_affiliation ?? actor.affiliation,
        is_featured: body.is_featured,
        is_breaking: body.is_breaking,
        status: body.status ?? "draft",
      },
      actor
    );

    return NextResponse.json({ article }, { status: body.id ? 200 : 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal menyimpan artikel." },
      { status: 500 }
    );
  }
}
