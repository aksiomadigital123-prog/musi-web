import { NextRequest, NextResponse } from "next/server";
import { createPublicComment } from "@/lib/data/repository";

const rateLimitStore = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 3;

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

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      article_id?: string;
      author_name?: string;
      affiliation_tag?: string;
      content?: string;
      website?: string;
    };

    // Honeypot check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json(
        { error: "Permintaan ditolak oleh filter anti-spam." },
        { status: 400 }
      );
    }

    const forwarded = request.headers.get("x-forwarded-for") ?? "local";
    const ip = forwarded.split(",")[0]?.trim() || "local";

    if (!checkRateLimit(`comment:${ip}`)) {
      return NextResponse.json(
        {
          error:
            "Terlalu banyak komentar dikirim dalam waktu singkat. Mohon tunggu 1 menit.",
        },
        { status: 429 }
      );
    }

    if (!body.article_id || !body.author_name || !body.content) {
      return NextResponse.json(
        { error: "Nama, artikel, dan isi komentar wajib diisi." },
        { status: 400 }
      );
    }

    if (body.author_name.trim().length < 2 || body.content.trim().length < 5) {
      return NextResponse.json(
        { error: "Komentar terlalu singkat (minimal 5 karakter)." },
        { status: 400 }
      );
    }

    const comment = await createPublicComment({
      article_id: body.article_id,
      author_name: body.author_name,
      affiliation_tag: body.affiliation_tag || "Warga KEMASS",
      content: body.content,
      client_fingerprint: ip,
    });

    return NextResponse.json(
      {
        comment,
        message:
          "Terima kasih! Komentar Anda telah masuk dan menunggu persetujuan kurasi redaksi.",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal menyimpan komentar." },
      { status: 500 }
    );
  }
}
