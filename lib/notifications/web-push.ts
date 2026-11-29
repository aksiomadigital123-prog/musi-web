import { setVapidDetails, sendNotification } from "web-push";
import fs from "fs";
import path from "path";
import { createAdminClient } from "@/lib/supabase/server";
import type { PushSubscriptionRecord } from "@/types/database.types";

export interface PushSubscriptionPayload {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  notify_articles?: boolean;
  notify_prayer?: boolean;
}

export interface PushNotificationMessage {
  type: "article" | "prayer";
  title: string;
  body: string;
  url: string;
  icon?: string;
  tag?: string;
  prayerKey?: string;
}

const LOCAL_STORE_PATH = path.resolve(process.cwd(), ".data/push_subscriptions.json");

function ensureLocalStore(): PushSubscriptionRecord[] {
  try {
    if (!fs.existsSync(LOCAL_STORE_PATH)) {
      fs.mkdirSync(path.dirname(LOCAL_STORE_PATH), { recursive: true });
      fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify([]), "utf-8");
      return [];
    }
    const raw = fs.readFileSync(LOCAL_STORE_PATH, "utf-8");
    return JSON.parse(raw) as PushSubscriptionRecord[];
  } catch {
    return [];
  }
}

function saveLocalStore(records: PushSubscriptionRecord[]) {
  try {
    fs.mkdirSync(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(records, null, 2), "utf-8");
  } catch (err) {
    console.error("[WebPush] Gagal menyimpan ke fallback lokal:", err);
  }
}

// Inisialisasi konfigurasi VAPID
export function configureWebPush() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:musijurnal2026@gmail.com";

  if (!publicKey || !privateKey) {
    console.warn("[WebPush] Kunci VAPID belum dikonfigurasi di environment.");
    return false;
  }

  try {
    setVapidDetails(subject, publicKey, privateKey);
    return true;
  } catch (err) {
    console.error("[WebPush] Gagal inisialisasi setVapidDetails:", err);
    return false;
  }
}

// Simpan atau perbarui preferensi subscription
export async function saveSubscription(
  payload: PushSubscriptionPayload,
  userAgent?: string
): Promise<{ success: boolean; id?: string }> {
  const admin = createAdminClient();
  const endpoint = payload.endpoint;
  const p256dh = payload.keys?.p256dh;
  const auth = payload.keys?.auth;
  const notifyArticles = payload.notify_articles ?? true;
  const notifyPrayer = payload.notify_prayer ?? true;

  if (!endpoint || !p256dh || !auth) {
    throw new Error("Payload subscription tidak lengkap (endpoint/p256dh/auth wajib ada).");
  }

  if (admin) {
    try {
      const { data, error } = await admin
        .from("push_subscriptions")
        .upsert(
          {
            endpoint,
            p256dh,
            auth,
            notify_articles: notifyArticles,
            notify_prayer: notifyPrayer,
            user_agent: userAgent ?? null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "endpoint" }
        )
        .select("id")
        .maybeSingle();

      if (!error && data) {
        return { success: true, id: data.id };
      }
      if (error && error.code !== "42P01") {
        console.warn("[WebPush] Gagal upsert ke Supabase, menggunakan fallback lokal:", error.message);
      }
    } catch (err) {
      console.warn("[WebPush] Exception koneksi Supabase, menggunakan fallback lokal:", err);
    }
  }

  // Fallback lokal jika tabel Supabase belum siap
  const records = ensureLocalStore();
  const existingIdx = records.findIndex((r) => r.endpoint === endpoint);
  const now = new Date().toISOString();

  if (existingIdx >= 0) {
    records[existingIdx] = {
      ...records[existingIdx],
      p256dh,
      auth,
      notify_articles: notifyArticles,
      notify_prayer: notifyPrayer,
      user_agent: userAgent ?? records[existingIdx].user_agent,
      updated_at: now,
    };
    saveLocalStore(records);
    return { success: true, id: records[existingIdx].id };
  } else {
    const newRecord: PushSubscriptionRecord = {
      id: "local-" + Math.random().toString(36).substring(2, 11),
      endpoint,
      p256dh,
      auth,
      notify_articles: notifyArticles,
      notify_prayer: notifyPrayer,
      last_notified_prayer: null,
      user_agent: userAgent ?? null,
      created_at: now,
      updated_at: now,
    };
    records.push(newRecord);
    saveLocalStore(records);
    return { success: true, id: newRecord.id };
  }
}

// Hapus subscription (unsubscribe atau endpoint kedaluwarsa)
export async function removeSubscription(endpoint: string): Promise<boolean> {
  const admin = createAdminClient();
  if (admin) {
    try {
      await admin.from("push_subscriptions").delete().eq("endpoint", endpoint);
    } catch {
      // Abaikan jika tabel belum ada
    }
  }

  const records = ensureLocalStore();
  const filtered = records.filter((r) => r.endpoint !== endpoint);
  if (filtered.length !== records.length) {
    saveLocalStore(filtered);
  }
  return true;
}

// Ambil subscriber untuk artikel baru
export async function getArticleSubscribers(): Promise<PushSubscriptionRecord[]> {
  const admin = createAdminClient();
  if (admin) {
    try {
      const { data, error } = await admin
        .from("push_subscriptions")
        .select("*")
        .eq("notify_articles", true);

      if (!error && Array.isArray(data)) {
        return data as PushSubscriptionRecord[];
      }
    } catch {
      // Fallback
    }
  }

  const records = ensureLocalStore();
  return records.filter((r) => r.notify_articles !== false);
}

// Ambil subscriber untuk pengingat sholat Kairo
export async function getPrayerSubscribers(): Promise<PushSubscriptionRecord[]> {
  const admin = createAdminClient();
  if (admin) {
    try {
      const { data, error } = await admin
        .from("push_subscriptions")
        .select("*")
        .eq("notify_prayer", true);

      if (!error && Array.isArray(data)) {
        return data as PushSubscriptionRecord[];
      }
    } catch {
      // Fallback
    }
  }

  const records = ensureLocalStore();
  return records.filter((r) => r.notify_prayer !== false);
}

// Perbarui penanda waktu sholat terakhir untuk subscriber
export async function markPrayerNotified(
  subscriberIds: string[],
  marker: string
): Promise<void> {
  if (subscriberIds.length === 0) return;

  const admin = createAdminClient();
  if (admin) {
    try {
      await admin
        .from("push_subscriptions")
        .update({ last_notified_prayer: marker, updated_at: new Date().toISOString() })
        .in("id", subscriberIds);
    } catch {
      // Abaikan jika tabel belum ada
    }
  }

  const records = ensureLocalStore();
  let changed = false;
  for (const r of records) {
    if (subscriberIds.includes(r.id)) {
      r.last_notified_prayer = marker;
      r.updated_at = new Date().toISOString();
      changed = true;
    }
  }
  if (changed) {
    saveLocalStore(records);
  }
}

// Kirim push ke satu subscriber dengan penanganan error & auto-cleanup
export async function sendPushToSubscriber(
  sub: PushSubscriptionRecord,
  message: PushNotificationMessage
): Promise<{ success: boolean; expired?: boolean }> {
  const pushConfig = {
    endpoint: sub.endpoint,
    keys: {
      p256dh: sub.p256dh,
      auth: sub.auth,
    },
  };

  try {
    await sendNotification(pushConfig, JSON.stringify(message));
    return { success: true };
  } catch (err: unknown) {
    const error = err as { statusCode?: number; message?: string };
    if (error.statusCode === 410 || error.statusCode === 404) {
      console.log(`[WebPush] Endpoint kedaluwarsa (${error.statusCode}). Menghapus subscriber: ${sub.id}`);
      await removeSubscription(sub.endpoint);
      return { success: false, expired: true };
    }
    console.error(`[WebPush] Gagal mengirim ke subscriber ${sub.id}:`, error.message || error);
    return { success: false };
  }
}

// Kirim pesan ke banyak subscriber secara paralel (fan-out)
export async function broadcastPush(
  subscribers: PushSubscriptionRecord[],
  message: PushNotificationMessage
): Promise<{ total: number; sent: number; failed: number; cleaned: number }> {
  if (!configureWebPush()) {
    console.warn("[WebPush] Penyiaran dibatalkan: VAPID keys belum valid.");
    return { total: subscribers.length, sent: 0, failed: subscribers.length, cleaned: 0 };
  }

  let sent = 0;
  let failed = 0;
  let cleaned = 0;

  await Promise.allSettled(
    subscribers.map(async (sub) => {
      const res = await sendPushToSubscriber(sub, message);
      if (res.success) {
        sent++;
      } else {
        failed++;
        if (res.expired) cleaned++;
      }
    })
  );

  return { total: subscribers.length, sent, failed, cleaned };
}
