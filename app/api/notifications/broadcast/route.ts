import { NextRequest, NextResponse } from "next/server";
import {
  getArticleSubscribers,
  broadcastPush,
  type PushNotificationMessage,
} from "@/lib/notifications/web-push";
import { getCurrentEditorialUser } from "@/lib/data/repository";

export async function POST(req: NextRequest) {
  try {
    // Verifikasi autorisasi: Redaksi login atau secret token
    const cronSecret = req.headers.get("x-cron-secret") || req.headers.get("authorization");
    const validSecret = process.env.CRON_SECRET;
    const isSecretAuthorized =
      validSecret &&
      (cronSecret === validSecret || cronSecret === `Bearer ${validSecret}`);

    if (!isSecretAuthorized) {
      const actor = await getCurrentEditorialUser();
      if (!actor || !actor.is_active) {
        return NextResponse.json(
          { error: "Akses ditolak: Hanya redaksi yang dapat menyiarkan notifikasi artikel." },
          { status: 401 }
        );
      }
    }

    const body = (await req.json()) as {
      title?: string;
      excerpt?: string;
      url?: string;
      slug?: string;
    };

    if (!body || !body.title || !body.url) {
      return NextResponse.json(
        { error: "Judul (title) dan tautan (url) artikel wajib disertakan." },
        { status: 400 }
      );
    }

    const subscribers = await getArticleSubscribers();
    if (subscribers.length === 0) {
      return NextResponse.json({
        success: true,
        message: "Tidak ada subscriber aktif dengan preferensi notify_articles.",
        stats: { total: 0, sent: 0, failed: 0, cleaned: 0 },
      });
    }

    const message: PushNotificationMessage = {
      type: "article",
      title: `Warta Baru: ${body.title}`,
      body:
        body.excerpt && body.excerpt.trim().length > 0
          ? body.excerpt.trim()
          : "Terdapat tulisan wacana atau kabar terbaru di portal Musi Jurnal.",
      url: body.url,
      icon: "/icons/pwa-favicon-192.png",
      tag: body.slug ? `article-${body.slug}` : `article-${Date.now()}`,
    };

    const stats = await broadcastPush(subscribers, message);

    return NextResponse.json({
      success: true,
      message: `Notifikasi artikel berhasil disiarkan ke ${stats.sent} subscriber.`,
      stats,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan internal.";
    console.error("[API Broadcast] Error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
