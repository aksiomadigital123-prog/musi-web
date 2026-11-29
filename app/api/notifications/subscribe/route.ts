import { NextRequest, NextResponse } from "next/server";
import {
  saveSubscription,
  removeSubscription,
  type PushSubscriptionPayload,
} from "@/lib/notifications/web-push";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as PushSubscriptionPayload;

    if (!body || !body.endpoint || !body.keys?.p256dh || !body.keys?.auth) {
      return NextResponse.json(
        { error: "Parameter langganan tidak valid (endpoint dan keys wajib disertakan)." },
        { status: 400 }
      );
    }

    const userAgent = req.headers.get("user-agent") || undefined;
    const result = await saveSubscription(body, userAgent);

    return NextResponse.json({
      success: true,
      message: "Preferensi notifikasi berhasil disimpan.",
      id: result.id,
      preferences: {
        notify_articles: body.notify_articles ?? true,
        notify_prayer: body.notify_prayer ?? true,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan internal.";
    console.error("[API Subscribe] Error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { endpoint } = (await req.json()) as { endpoint?: string };

    if (!endpoint) {
      return NextResponse.json(
        { error: "Endpoint wajib disertakan untuk pembatalan langganan." },
        { status: 400 }
      );
    }

    await removeSubscription(endpoint);
    return NextResponse.json({
      success: true,
      message: "Langganan notifikasi berhasil dibatalkan.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan internal.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
