import { NextRequest, NextResponse } from "next/server";
import { searchArticlesTrgm } from "@/lib/data/repository";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
  const limitParam = Number(request.nextUrl.searchParams.get("limit") ?? "8");
  const limit = Number.isFinite(limitParam)
    ? Math.min(12, Math.max(1, Math.floor(limitParam)))
    : 8;

  if (!q) {
    return NextResponse.json(
      { results: [], query: "" },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const results = await searchArticlesTrgm(q, limit);
    return NextResponse.json(
      { results, query: q },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[API][/api/search] Gagal mengeksekusi pencarian:", err);
    return NextResponse.json(
      { results: [], query: q },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}
