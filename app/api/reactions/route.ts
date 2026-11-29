import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getArticleReactionSummary,
  toggleArticleReaction,
} from "@/lib/data/repository";
import type { ArticleReactionType } from "@/types/database.types";

const READER_FP_COOKIE = "mj_reader_fp";
const VALID_REACTIONS: ReadonlySet<ArticleReactionType> = new Set([
  "insightful",
  "proud",
  "love",
  "surprised",
  "amusing",
]);

const rateLimitStore = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 35;

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitStore.get(key) ?? []).filter(
    (ts) => now - ts < WINDOW_MS
  );
  if (timestamps.length >= MAX_REQUESTS) {
    rateLimitStore.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitStore.set(key, timestamps);
  return true;
}

function getRequestIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "local";
  return forwarded.split(",")[0]?.trim() || "local";
}

function buildCookieFingerprint(): string {
  return crypto.randomUUID();
}

export async function GET(request: NextRequest) {
  const articleId = request.nextUrl.searchParams.get("articleId")?.trim();
  if (!articleId) {
    return NextResponse.json(
      { error: "Parameter articleId wajib disertakan." },
      { status: 400 }
    );
  }

  const readerFp = request.cookies.get(READER_FP_COOKIE)?.value;
  const summary = await getArticleReactionSummary(articleId, readerFp);
  return NextResponse.json(summary, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: NextRequest) {
  try {
    const ip = getRequestIp(request);
    if (!checkRateLimit(`reaction:${ip}`)) {
      return NextResponse.json(
        {
          error:
            "Terlalu banyak klik reaksi dalam waktu singkat. Tunggu sebentar ya.",
        },
        { status: 429 }
      );
    }

    const body = (await request.json()) as {
      articleId?: string;
      reactionType?: string;
    };

    const articleId = body.articleId?.trim();
    const reactionType = body.reactionType?.trim() as
      | ArticleReactionType
      | undefined;

    if (!articleId) {
      return NextResponse.json(
        { error: "ID artikel tidak valid." },
        { status: 400 }
      );
    }

    if (!reactionType || !VALID_REACTIONS.has(reactionType)) {
      return NextResponse.json(
        { error: "Jenis reaksi tidak dikenali." },
        { status: 400 }
      );
    }

    const existingCookie = request.cookies.get(READER_FP_COOKIE)?.value;
    const readerFp =
      existingCookie && existingCookie.length >= 12
        ? existingCookie
        : buildCookieFingerprint();

    const result = await toggleArticleReaction({
      articleId,
      reactionType,
      clientFingerprint: readerFp,
    });

    const response = NextResponse.json({
      ...result.summary,
      active: result.active,
    });

    if (!existingCookie) {
      response.cookies.set(READER_FP_COOKIE, readerFp, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    return response;
  } catch (err) {
    return NextResponse.json(
      {
        error:
          (err as Error).message || "Gagal memproses reaksi artikel saat ini.",
      },
      { status: 500 }
    );
  }
}
