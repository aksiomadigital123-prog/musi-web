import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  ArticleRubric,
  ArticleSection,
  ComplaintUrgency,
  ComplaintStatus,
  SubmissionStatus,
} from "@/types/database.types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  if (!url || !anonKey) return false;
  if (
    url.includes("your-project-id") ||
    url.includes("placeholder") ||
    anonKey.includes("placeholder")
  ) {
    return false;
  }
  return url.startsWith("https://") || url.startsWith("http://");
}

export function estimateReadingTime(content: string): number {
  const stripped = content
    .replace(/\[arab\]|\[\/arab\]/gi, " ")
    .replace(/[#>*_`~\[\]()]/g, " ")
    .trim();
  if (!stripped) return 1;
  const words = stripped.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 190));
}

export function formatTanggalIndo(dateString: string | null | undefined): string {
  if (!dateString) return "Draf redaksi";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak valid";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Cairo",
  }).format(date);
}

export function formatTanggalSingkat(dateString: string | null | undefined): string {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Cairo",
  }).format(date);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 90);
}

export function generateTicketNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let rand = "";
  for (let i = 0; i < 4; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `MJ-ADU-${y}${m}${d}-${rand}`;
}

export function getRubricLabel(rubric: ArticleRubric): string {
  const labels: Record<ArticleRubric, string> = {
    news: "Musi News",
    report: "Musi Report",
    feature: "Musi Feature",
    opinion: "Musi Opinion",
    beasiswa: "Beasiswa",
    lomba: "Lomba & Prestasi",
    akademik: "Akademik Al-Azhar",
    panduan: "Panduan Masisir",
  };
  return labels[rubric] ?? rubric;
}

export function getSectionLabel(section: ArticleSection): string {
  const labels: Record<ArticleSection, string> = {
    kabar: "Kabar KEMASS",
    wacana: "Cerita & Wacana",
    info: "Musi Info",
  };
  return labels[section];
}

export function getSectionFromRubric(rubric: ArticleRubric): ArticleSection {
  if (rubric === "news" || rubric === "report") return "kabar";
  if (rubric === "feature" || rubric === "opinion") return "wacana";
  return "info";
}

export function getArticleHref(section: ArticleSection, slug: string): string {
  if (section === "kabar") return `/kabar/${slug}`;
  if (section === "wacana") return `/wacana/${slug}`;
  return `/info/${slug}`;
}

export function getSubmissionStatusLabel(status: SubmissionStatus): string {
  const map: Record<SubmissionStatus, string> = {
    pending: "Menunggu Kurasi",
    reviewing: "Sedang Ditelaah",
    accepted: "Diterima Redaksi",
    rejected: "Dikembalikan",
  };
  return map[status];
}

export function getUrgencyLabel(urgency: ComplaintUrgency): string {
  const map: Record<ComplaintUrgency, string> = {
    low: "Rendah",
    medium: "Sedang",
    emergency: "Darurat",
  };
  return map[urgency];
}

export function getComplaintStatusLabel(status: ComplaintStatus): string {
  const map: Record<ComplaintStatus, string> = {
    open: "Laporan Masuk",
    investigating: "Dalam Penanganan",
    resolved: "Selesai",
    closed: "Ditutup",
  };
  return map[status];
}

export interface ParsedSocialEmbed {
  platform: "instagram" | "tiktok";
  kind: "post" | "profile";
  embedUrl: string | null;
  originalUrl: string;
  handleOrCode: string;
}

export function parseSocialEmbed(
  url: string,
  platform: "instagram" | "tiktok"
): ParsedSocialEmbed {
  const cleaned = url.trim();
  if (platform === "instagram") {
    const match = cleaned.match(
      /instagram\.com\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/i
    );
    if (match?.[1]) {
      const segment = cleaned.includes("/reel/") ? "reel" : "p";
      return {
        platform: "instagram",
        kind: "post",
        embedUrl: `https://www.instagram.com/${segment}/${match[1]}/embed/captioned/`,
        originalUrl: cleaned,
        handleOrCode: match[1],
      };
    }
    const profileMatch = cleaned.match(/instagram\.com\/([A-Za-z0-9_.]+)/i);
    return {
      platform: "instagram",
      kind: "profile",
      embedUrl: null,
      originalUrl: cleaned || "https://www.instagram.com/musijurnal/",
      handleOrCode: profileMatch?.[1] ? `@${profileMatch[1]}` : "@musijurnal",
    };
  }

  const tiktokVideoMatch = cleaned.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i);
  if (tiktokVideoMatch?.[1]) {
    return {
      platform: "tiktok",
      kind: "post",
      embedUrl: `https://www.tiktok.com/embed/v2/${tiktokVideoMatch[1]}`,
      originalUrl: cleaned,
      handleOrCode: tiktokVideoMatch[1],
    };
  }
  const tiktokHandle = cleaned.match(/tiktok\.com\/@([A-Za-z0-9_.]+)/i);
  return {
    platform: "tiktok",
    kind: "profile",
    embedUrl: null,
    originalUrl: cleaned || "https://www.tiktok.com/@musijurnal",
    handleOrCode: tiktokHandle?.[1] ? `@${tiktokHandle[1]}` : "@musijurnal",
  };
}
