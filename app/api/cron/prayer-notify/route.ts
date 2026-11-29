import { NextRequest, NextResponse } from "next/server";
import {
  getCairoClock,
  computeCairoFallbackPrayerData,
  type PrayerKey,
} from "@/lib/prayer-times";
import {
  getPrayerSubscribers,
  broadcastPush,
  markPrayerNotified,
  type PushNotificationMessage,
} from "@/lib/notifications/web-push";

const FARD_PRAYERS: { key: PrayerKey; label: string }[] = [
  { key: "Fajr", label: "Subuh" },
  { key: "Dhuhr", label: "Dzuhur" },
  { key: "Asr", label: "Ashar" },
  { key: "Maghrib", label: "Maghrib" },
  { key: "Isha", label: "Isya" },
];

function parseTimeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

export async function GET(req: NextRequest) {
  try {
    // 1. Verifikasi Kunci Pengaman Cron
    const authHeader = req.headers.get("authorization");
    const cronSecretHeader = req.headers.get("x-cron-secret");
    const configuredSecret = process.env.CRON_SECRET;

    if (configuredSecret) {
      const isBearerValid = authHeader === `Bearer ${configuredSecret}`;
      const isHeaderValid = cronSecretHeader === configuredSecret;
      const urlSecret = req.nextUrl.searchParams.get("secret") === configuredSecret;

      if (!isBearerValid && !isHeaderValid && !urlSecret) {
        return NextResponse.json(
          { error: "Akses ditolak: Header CRON_SECRET tidak valid." },
          { status: 401 }
        );
      }
    }

    // 2. Waktu Nyata Kairo (Africa/Cairo)
    const now = new Date();
    const clock = getCairoClock(now);
    const currentMinutes = clock.hour * 60 + clock.minute;

    // 3. Hisab Jadwal Sholat Kairo Hari Ini (Egyptian General Authority of Survey)
    const prayerData = computeCairoFallbackPrayerData(now);

    // 4. Periksa apakah waktu saat ini berada di dalam jendela ±2 menit salah satu sholat fardhu
    let activePrayer: { key: PrayerKey; label: string; time: string; marker: string } | null = null;

    for (const p of FARD_PRAYERS) {
      const pTime = prayerData.timings[p.key];
      const pMinutes = parseTimeToMinutes(pTime);
      const diff = currentMinutes - pMinutes;

      // Toleransi ±2 menit masuk waktu sholat
      if (Math.abs(diff) <= 2) {
        activePrayer = {
          key: p.key,
          label: p.label,
          time: pTime,
          marker: `${clock.dateKey}-${p.key}`,
        };
        break;
      }
    }

    if (!activePrayer) {
      return NextResponse.json({
        success: true,
        message: "Tidak ada waktu sholat fardhu dalam jendela ±2 menit saat ini.",
        cairoTime: `${String(clock.hour).padStart(2, "0")}:${String(clock.minute).padStart(2, "0")}`,
        timings: prayerData.timings,
      });
    }

    // 5. Ambil subscriber yang memilih notify_prayer dan belum menerima notifikasi sesi sholat ini
    const allPrayerSubscribers = await getPrayerSubscribers();
    const pendingSubscribers = allPrayerSubscribers.filter(
      (sub) => sub.last_notified_prayer !== activePrayer!.marker
    );

    if (pendingSubscribers.length === 0) {
      return NextResponse.json({
        success: true,
        message: `Notifikasi sholat ${activePrayer.label} (${activePrayer.marker}) sudah pernah dikirimkan ke seluruh subscriber pada sesi ini.`,
        activePrayer,
      });
    }

    // 6. Buat Pesan Push Pengingat Sholat Kairo
    const pushMessage: PushNotificationMessage = {
      type: "prayer",
      title: `Waktu Sholat ${activePrayer.label} — Kairo`,
      body: `Telah masuk waktu sholat ${activePrayer.label} untuk wilayah Kairo dan sekitarnya (${activePrayer.time} CLT). Mari tunaikan panggilan sholat.`,
      url: "/",
      icon: "/icons/pwa-favicon-192.png",
      tag: `musi-prayer-${activePrayer.marker}`,
      prayerKey: activePrayer.key,
    };

    // 7. Siarkan Notifikasi ke Seluruh Subscriber yang Memenuhi Syarat
    const stats = await broadcastPush(pendingSubscribers, pushMessage);

    // 8. Tandai sesi sholat ini agar tidak terkirim ganda pada eksekusi cron berikutnya
    const notifiedIds = pendingSubscribers.map((s) => s.id);
    await markPrayerNotified(notifiedIds, activePrayer.marker);

    return NextResponse.json({
      success: true,
      message: `Berhasil mengirim pengingat waktu sholat ${activePrayer.label} ke ${stats.sent} subscriber.`,
      activePrayer,
      stats,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan internal cron.";
    console.error("[Cron Prayer Notify] Error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
