export type PrayerKey = "Fajr" | "Sunrise" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

export interface PrayerScheduleItem {
  key: PrayerKey;
  label: string;
  time: string; // HH:MM (24-hour Cairo local time)
  minutesFromMidnight: number;
  isFard: boolean;
}

export interface CairoPrayerData {
  dateKey: string; // YYYY-MM-DD in Africa/Cairo
  gregorianLabel: string;
  hijriLabel: string;
  source: "aladhan" | "offline-egas";
  timings: Record<PrayerKey, string>;
}

export const CAIRO_COORDS = {
  latitude: 30.0444,
  longitude: 31.2357,
  method: 5, // Egyptian General Authority of Survey
  timeZone: "Africa/Cairo",
} as const;

export const PRAYER_CACHE_KEY = "musi_cairo_prayer_times_v1";

const HIJRI_MONTHS_ID: Record<number, string> = {
  1: "Muharram",
  2: "Safar",
  3: "Rabiul Awal",
  4: "Rabiul Akhir",
  5: "Jumadil Awal",
  6: "Jumadil Akhir",
  7: "Rajab",
  8: "Syaban",
  9: "Ramadhan",
  10: "Syawal",
  11: "Zulkaidah",
  12: "Zulhijah",
};

export function getCairoClock(now: Date = new Date()): {
  dateKey: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  secondsFromMidnight: number;
  offsetHours: number;
  gregorianLabel: string;
} {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CAIRO_COORDS.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = p.value;
  }

  const year = Number(map.year || 2026);
  const month = Number(map.month || 1);
  const day = Number(map.day || 1);
  const hour = Number(map.hour || 0) % 24;
  const minute = Number(map.minute || 0);
  const second = Number(map.second || 0);
  const dateKey = `${String(year).padStart(4, "0")}-${String(month).padStart(
    2,
    "0"
  )}-${String(day).padStart(2, "0")}`;

  // Deteksi offset UTC aktif Africa/Cairo (+2 musim dingin / +3 DST musim panas)
  const utcMs = Date.UTC(year, month - 1, day, hour, minute, 0);
  const offsetHours = Math.round((utcMs - now.getTime()) / 3_600_000);

  const gregorianLabel = new Intl.DateTimeFormat("id-ID", {
    timeZone: CAIRO_COORDS.timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  return {
    dateKey,
    year,
    month,
    day,
    hour,
    minute,
    second,
    secondsFromMidnight: hour * 3600 + minute * 60 + second,
    offsetHours,
    gregorianLabel,
  };
}

export function getFallbackHijriDate(now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      timeZone: CAIRO_COORDS.timeZone,
      day: "numeric",
      month: "numeric",
      year: "numeric",
    }).formatToParts(now);

    const day = parts.find((p) => p.type === "day")?.value ?? "";
    const monthNum = Number(parts.find((p) => p.type === "month")?.value ?? "1");
    const year = parts.find((p) => p.type === "year")?.value ?? "";
    const monthName = HIJRI_MONTHS_ID[monthNum] ?? "Hijriah";
    if (day && year) {
      return `${day} ${monthName} ${year} H`;
    }
  } catch {
    // Fallback below
  }
  return "Kalender Hijriah Kairo";
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function normalizeMinutes(hours: number): string {
  const totalMinutes = Math.round(((hours % 24) + 24) % 24 * 60) % 1440;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Fallback astronomis akurat untuk Kairo dengan parameter
 * Egyptian General Authority of Survey (Method 5: Fajr 19.5°, Isha 17.5°).
 */
export function computeCairoFallbackPrayerData(now: Date = new Date()): CairoPrayerData {
  const clock = getCairoClock(now);
  const { year, month, day, offsetHours, dateKey, gregorianLabel } = clock;

  // Julian Date pada pukul 12:00 waktu setempat
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd =
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    b -
    1524.5;

  const d = jd - 2451545.0;
  const g = (357.529 + 0.98560028 * d) % 360;
  const q = (280.459 + 0.98564736 * d) % 360;
  const l = (q + 1.915 * Math.sin(degToRad(g)) + 0.02 * Math.sin(degToRad(2 * g))) % 360;
  const e = 23.439 - 0.00000036 * d;

  const ra = radToDeg(
    Math.atan2(Math.cos(degToRad(e)) * Math.sin(degToRad(l)), Math.cos(degToRad(l)))
  ) / 15;
  const eqT = q / 15 - (((ra % 24) + 24) % 24);
  const decl = radToDeg(Math.asin(Math.sin(degToRad(e)) * Math.sin(degToRad(l))));

  const midDay = 12 + offsetHours - CAIRO_COORDS.longitude / 15 - eqT;
  const latRad = degToRad(CAIRO_COORDS.latitude);
  const declRad = degToRad(decl);

  const hourAngleForElevation = (angleDeg: number): number => {
    const cosH =
      (Math.sin(degToRad(angleDeg)) - Math.sin(latRad) * Math.sin(declRad)) /
      (Math.cos(latRad) * Math.cos(declRad));
    const clamped = Math.max(-1, Math.min(1, cosH));
    return radToDeg(Math.acos(clamped)) / 15;
  };

  // Asr (Mazhab Syafi'i/Jumhur: bayangan = 1 + tan(|lat - decl|))
  const asrShadowElevation = radToDeg(
    Math.atan(1 / (1 + Math.tan(Math.abs(latRad - declRad))))
  );

  const fajr = midDay - hourAngleForElevation(-19.5);
  const sunrise = midDay - hourAngleForElevation(-0.833);
  const dhuhr = midDay + 1 / 60;
  const asr = midDay + hourAngleForElevation(asrShadowElevation);
  const maghrib = midDay + hourAngleForElevation(-0.833);
  const isha = midDay + hourAngleForElevation(-17.5);

  return {
    dateKey,
    gregorianLabel,
    hijriLabel: getFallbackHijriDate(now),
    source: "offline-egas",
    timings: {
      Fajr: normalizeMinutes(fajr),
      Sunrise: normalizeMinutes(sunrise),
      Dhuhr: normalizeMinutes(dhuhr),
      Asr: normalizeMinutes(asr),
      Maghrib: normalizeMinutes(maghrib),
      Isha: normalizeMinutes(isha),
    },
  };
}

function cleanTimeString(raw?: string): string | null {
  if (!raw) return null;
  const match = raw.match(/(\d{1,2}:\d{2})/);
  if (!match) return null;
  const [h, m] = match[1].split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function parseAladhanPayload(
  payload: unknown,
  now: Date = new Date()
): CairoPrayerData | null {
  if (!payload || typeof payload !== "object") return null;
  const data = (payload as { data?: Record<string, unknown> }).data;
  if (!data || typeof data !== "object") return null;

  const rawTimings = data.timings as Record<string, string> | undefined;
  if (!rawTimings) return null;

  const Fajr = cleanTimeString(rawTimings.Fajr);
  const Sunrise = cleanTimeString(rawTimings.Sunrise);
  const Dhuhr = cleanTimeString(rawTimings.Dhuhr);
  const Asr = cleanTimeString(rawTimings.Asr);
  const Maghrib = cleanTimeString(rawTimings.Maghrib);
  const Isha = cleanTimeString(rawTimings.Isha);
  if (!Fajr || !Sunrise || !Dhuhr || !Asr || !Maghrib || !Isha) return null;

  const clock = getCairoClock(now);
  let hijriLabel = getFallbackHijriDate(now);

  const hijri = (
    data.date as
      | {
          hijri?: {
            day?: string;
            month?: { number?: number; en?: string };
            year?: string;
          };
        }
      | undefined
  )?.hijri;

  if (hijri?.day && hijri?.year) {
    const monthNum = Number(hijri.month?.number ?? 0);
    const monthId = HIJRI_MONTHS_ID[monthNum] ?? hijri.month?.en ?? "Hijriah";
    hijriLabel = `${hijri.day} ${monthId} ${hijri.year} H`;
  }

  return {
    dateKey: clock.dateKey,
    gregorianLabel: clock.gregorianLabel,
    hijriLabel,
    source: "aladhan",
    timings: { Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha },
  };
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function getPrayerState(
  data: CairoPrayerData,
  now: Date = new Date()
): {
  schedule: PrayerScheduleItem[];
  currentPrayer: PrayerKey;
  nextPrayer: PrayerScheduleItem;
  countdownLabel: string;
  countdownSeconds: number;
} {
  const schedule: PrayerScheduleItem[] = [
    { key: "Fajr", label: "Subuh", time: data.timings.Fajr, minutesFromMidnight: toMinutes(data.timings.Fajr), isFard: true },
    { key: "Sunrise", label: "Terbit", time: data.timings.Sunrise, minutesFromMidnight: toMinutes(data.timings.Sunrise), isFard: false },
    { key: "Dhuhr", label: "Dzuhur", time: data.timings.Dhuhr, minutesFromMidnight: toMinutes(data.timings.Dhuhr), isFard: true },
    { key: "Asr", label: "Ashar", time: data.timings.Asr, minutesFromMidnight: toMinutes(data.timings.Asr), isFard: true },
    { key: "Maghrib", label: "Maghrib", time: data.timings.Maghrib, minutesFromMidnight: toMinutes(data.timings.Maghrib), isFard: true },
    { key: "Isha", label: "Isya", time: data.timings.Isha, minutesFromMidnight: toMinutes(data.timings.Isha), isFard: true },
  ];

  const clock = getCairoClock(now);
  const nowSeconds = clock.secondsFromMidnight;

  // Sholat wajib berikutnya (lewatkan Terbit agar countdown selalu mengarah ke sholat berikutnya)
  const fardList = schedule.filter((item) => item.isFard);
  let nextPrayer = fardList[0];
  let targetSeconds = fardList[0].minutesFromMidnight * 60 + 86400; // Subuh besok default

  for (const item of fardList) {
    const itemSeconds = item.minutesFromMidnight * 60;
    if (itemSeconds > nowSeconds) {
      nextPrayer = item;
      targetSeconds = itemSeconds;
      break;
    }
  }

  let currentPrayer: PrayerKey = "Isha";
  for (const item of schedule) {
    if (nowSeconds >= item.minutesFromMidnight * 60) {
      currentPrayer = item.key;
    }
  }

  const diffSeconds = Math.max(0, targetSeconds - nowSeconds);
  const hh = Math.floor(diffSeconds / 3600);
  const mm = Math.floor((diffSeconds % 3600) / 60);
  const ss = diffSeconds % 60;
  const countdownLabel = `${String(hh).padStart(2, "0")}:${String(mm).padStart(
    2,
    "0"
  )}:${String(ss).padStart(2, "0")}`;

  return {
    schedule,
    currentPrayer,
    nextPrayer,
    countdownLabel,
    countdownSeconds: diffSeconds,
  };
}
