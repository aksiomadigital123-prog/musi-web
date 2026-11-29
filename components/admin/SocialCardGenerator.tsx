"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  Image as ImageIcon,
  Palette,
  Quote,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { getRubricLabel, slugify } from "@/lib/utils";
import type { Article } from "@/types/database.types";

export type SocialCardRatio = "1:1" | "4:5" | "9:16";
export type SocialCardTheme = "crimson" | "slate" | "cream";
export type SocialCardSticker =
  | "none"
  | "inspired-idea"
  | "curious-reader"
  | "focused-writer"
  | "delighted-cake";

export interface SocialCardPrefill {
  title: string;
  quote: string;
  author: string;
  rubricLabel: string;
  slug?: string;
}

const RATIO_CONFIG: Record<
  SocialCardRatio,
  { width: number; height: number; label: string; hint: string }
> = {
  "1:1": { width: 1080, height: 1080, label: "Square 1:1", hint: "1080×1080" },
  "4:5": { width: 1080, height: 1350, label: "Portrait 4:5", hint: "1080×1350" },
  "9:16": { width: 1080, height: 1920, label: "Story 9:16", hint: "1080×1920" },
};

const THEME_CONFIG: Record<
  SocialCardTheme,
  {
    label: string;
    bgTop: string;
    bgBottom: string;
    cardBg: string;
    textMain: string;
    textMuted: string;
    accent: string;
    badgeBg: string;
    badgeText: string;
    borderStroke: string;
    glowColor: string;
  }
> = {
  crimson: {
    label: "Songket Crimson",
    bgTop: "#8B1E2D",
    bgBottom: "#430B14",
    cardBg: "rgba(20, 6, 10, 0.24)",
    textMain: "#FAFAF9",
    textMuted: "#F1D4DA",
    accent: "#FBBF24",
    badgeBg: "#D4A017",
    badgeText: "#1E1208",
    borderStroke: "rgba(251, 191, 36, 0.34)",
    glowColor: "rgba(212, 160, 23, 0.22)",
  },
  slate: {
    label: "Malam Kairo Slate",
    bgTop: "#0F172A",
    bgBottom: "#090D16",
    cardBg: "rgba(30, 41, 59, 0.45)",
    textMain: "#F8FAFC",
    textMuted: "#CBD5E1",
    accent: "#FBBF24",
    badgeBg: "#8B1E2D",
    badgeText: "#FAFAF9",
    borderStroke: "rgba(251, 191, 36, 0.28)",
    glowColor: "rgba(168, 44, 61, 0.24)",
  },
  cream: {
    label: "Kertas Turots Cream",
    bgTop: "#FAFAF9",
    bgBottom: "#EFECE4",
    cardBg: "rgba(255, 255, 255, 0.72)",
    textMain: "#0F172A",
    textMuted: "#475569",
    accent: "#8B1E2D",
    badgeBg: "#8B1E2D",
    badgeText: "#FAFAF9",
    borderStroke: "rgba(139, 30, 45, 0.22)",
    glowColor: "rgba(212, 160, 23, 0.2)",
  },
};

const STICKER_OPTIONS: { value: SocialCardSticker; label: string }[] = [
  { value: "inspired-idea", label: "Ide Cemerlang" },
  { value: "curious-reader", label: "Pembaca Kritis" },
  { value: "focused-writer", label: "Penulis Fokus" },
  { value: "delighted-cake", label: "Selebrasi" },
  { value: "none", label: "Tanpa Stiker" },
];

export function extractArticleQuotePrefill(article: Article): SocialCardPrefill {
  const quoteMatch = article.content.match(/^>\s*(.+)$/m);
  const cleanedQuote = quoteMatch?.[1]
    ? quoteMatch[1].replace(/^["“]|["”]$/g, "").trim()
    : article.excerpt.trim();

  return {
    title: article.title,
    quote:
      cleanedQuote ||
      article.excerpt ||
      "Literasi membangun peradaban dari tepian Sungai Nil hingga Bumi Sriwijaya.",
    author: article.author_display_name || "Redaksi Musi Jurnal",
    rubricLabel: getRubricLabel(article.rubric),
    slug: article.slug,
  };
}

async function loadLocalImage(src: string): Promise<HTMLImageElement | null> {
  return await new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function containsArabic(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.replace(/\r\n/g, "\n").split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      if (lines.length > 0 && lines[lines.length - 1] !== "") {
        lines.push("");
      }
      continue;
    }
    const words = trimmed.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) lines.push(currentLine);
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = "";
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width <= maxWidth) {
              chunk += ch;
            } else {
              lines.push(chunk);
              chunk = ch;
            }
          }
          currentLine = chunk;
        } else {
          currentLine = word;
        }
      }
    }
    if (currentLine) lines.push(currentLine);
  }

  return lines.length > 0 ? lines : [""];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function SocialCardGenerator({
  initialData,
  compact = false,
}: {
  initialData: SocialCardPrefill;
  compact?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const assetsRef = useRef<{
    logo: HTMLImageElement | null;
    stickers: Record<string, HTMLImageElement | null>;
  }>({ logo: null, stickers: {} });

  const [ratio, setRatio] = useState<SocialCardRatio>("1:1");
  const [theme, setTheme] = useState<SocialCardTheme>("crimson");
  const [sticker, setSticker] = useState<SocialCardSticker>("inspired-idea");
  const [quote, setQuote] = useState(initialData.quote);
  const [author, setAuthor] = useState(initialData.author);
  const [rubricLabel, setRubricLabel] = useState(initialData.rubricLabel);
  const [title, setTitle] = useState(initialData.title);
  const [assetsReady, setAssetsReady] = useState(0);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    setQuote(initialData.quote);
    setAuthor(initialData.author);
    setRubricLabel(initialData.rubricLabel);
    setTitle(initialData.title);
  }, [
    initialData.quote,
    initialData.author,
    initialData.rubricLabel,
    initialData.title,
  ]);

  useEffect(() => {
    let cancelled = false;
    async function preloadAssets() {
      const logo = await loadLocalImage("/logo-icon.svg");
      const stickerImg =
        sticker !== "none"
          ? await loadLocalImage(`/mascot/${sticker}.svg`)
          : null;
      if (cancelled) return;
      assetsRef.current.logo = logo;
      if (sticker !== "none") {
        assetsRef.current.stickers[sticker] = stickerImg;
      }
      setAssetsReady((c) => c + 1);
    }
    void preloadAssets();
    return () => {
      cancelled = true;
    };
  }, [sticker]);

  const drawCard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = RATIO_CONFIG[ratio];
    const palette = THEME_CONFIG[theme];
    canvas.width = width;
    canvas.height = height;

    // 1. Latar gradien utama
    const bgGrad = ctx.createLinearGradient(0, 0, width * 0.65, height);
    bgGrad.addColorStop(0, palette.bgTop);
    bgGrad.addColorStop(1, palette.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Ornamen Songket geometris tipis & halo cahaya
    const glowGrad = ctx.createRadialGradient(
      width * 0.85,
      height * 0.14,
      20,
      width * 0.85,
      height * 0.14,
      width * 0.65
    );
    glowGrad.addColorStop(0, palette.glowColor);
    glowGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.strokeStyle = palette.borderStroke;
    ctx.lineWidth = 1.5;
    const step = 108;
    for (let x = -step; x < width + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + step * 0.5, step * 0.5);
      ctx.lineTo(x, step);
      ctx.globalAlpha = theme === "cream" ? 0.18 : 0.14;
      ctx.stroke();
    }
    ctx.restore();

    // 3. Bingkai kartu utama
    const padX = 72;
    const padY = ratio === "9:16" ? 110 : 72;
    const frameW = width - padX * 2;
    const frameH = height - padY * 2;

    drawRoundedRect(ctx, padX, padY, frameW, frameH, 42);
    ctx.fillStyle = palette.cardBg;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = palette.borderStroke;
    ctx.stroke();

    // Garis aksen emas ganda di atas bingkai
    ctx.save();
    ctx.fillStyle = palette.accent;
    drawRoundedRect(ctx, padX + 44, padY + 40, 96, 8, 4);
    ctx.fill();
    ctx.restore();

    // 4. Header: Logo Musi Jurnal + KEMASS + Rubric Pill
    const innerPad = 56;
    const contentLeft = padX + innerPad;
    const contentRight = padX + frameW - innerPad;
    const contentWidth = contentRight - contentLeft;
    const headerY = padY + 86;

    const logoImg = assetsRef.current.logo;
    if (logoImg) {
      ctx.drawImage(logoImg, contentLeft, headerY - 8, 72, 72);
    }

    const brandX = contentLeft + (logoImg ? 92 : 0);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = palette.textMain;
    ctx.font = '700 32px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText("MUSI JURNAL", brandX, headerY - 2);

    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 20px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText("Divisi Jurnalistik KEMASS Mesir", brandX, headerY + 36);

    // Pill Rubrik di sisi kanan header
    const badgeLabel = (rubricLabel || "Warta Redaksi").toUpperCase();
    ctx.font = '700 20px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    const badgeTextW = ctx.measureText(badgeLabel).width;
    const badgeW = Math.min(340, badgeTextW + 44);
    const badgeH = 48;
    const badgeX = contentRight - badgeW;
    const badgeY = headerY + 6;
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 24);
    ctx.fillStyle = palette.badgeBg;
    ctx.fill();
    ctx.fillStyle = palette.badgeText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeLabel, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1, badgeW - 24);

    // 5. Area Kutipan Utama (Auto-fit typography)
    const footerH = 210;
    const stickerReservedW = sticker !== "none" ? 210 : 0;
    const quoteAreaTop = headerY + 115;
    const quoteAreaBottom = padY + frameH - innerPad - footerH;

    // Tanda kutip besar aksen
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = palette.accent;
    ctx.font = '700 124px Georgia, "Amiri", serif';
    ctx.fillText("“", contentLeft - 8, quoteAreaTop - 26);

    const quoteBodyTop = quoteAreaTop + 66;
    const quoteBodyMaxH = Math.max(160, quoteAreaBottom - quoteBodyTop - 24);
    const cleanQuote = quote.trim() || "Tulis kutipan penting dari artikel ini...";
    const isArabicQuote = containsArabic(cleanQuote);

    let fontSize = ratio === "9:16" ? 56 : ratio === "4:5" ? 50 : 46;
    let lines: string[] = [];
    let lineHeight = fontSize * 1.42;

    while (fontSize >= 26) {
      ctx.font = isArabicQuote
        ? `700 ${Math.round(fontSize * 1.15)}px "Amiri", "Scheherazade New", Georgia, serif`
        : `700 ${fontSize}px "Plus Jakarta Sans", "Inter", system-ui, sans-serif`;
      lineHeight = fontSize * (isArabicQuote ? 1.7 : 1.38);
      lines = wrapTextLines(ctx, cleanQuote, contentWidth);
      const totalH = lines.length * lineHeight;
      if (totalH <= quoteBodyMaxH) {
        break;
      }
      fontSize -= 3;
    }

    // Batasi jika tetap sangat panjang
    const maxVisibleLines = Math.max(2, Math.floor(quoteBodyMaxH / lineHeight));
    if (lines.length > maxVisibleLines) {
      lines = lines.slice(0, maxVisibleLines);
      const last = lines[maxVisibleLines - 1];
      lines[maxVisibleLines - 1] =
        last.length > 4 ? `${last.slice(0, -3).trim()}...` : `${last}...`;
    }

    const totalTextH = lines.length * lineHeight;
    let cursorY = quoteBodyTop + Math.max(0, (quoteBodyMaxH - totalTextH) * 0.42);

    ctx.fillStyle = palette.textMain;
    ctx.textBaseline = "top";
    if (isArabicQuote) {
      ctx.textAlign = "right";
    } else {
      ctx.textAlign = "left";
    }

    for (const line of lines) {
      if (isArabicQuote) {
        ctx.fillText(line, contentRight, cursorY);
      } else {
        ctx.fillText(line, contentLeft, cursorY);
      }
      cursorY += lineHeight;
    }

    // 6. Blok Penulis, Judul Artikel Ringkas, Watermark, dan Stiker Maskot
    const footerTop = padY + frameH - innerPad - footerH;
    const textLimitW = contentWidth - stickerReservedW - 16;

    // Garis pemisah tipis
    ctx.strokeStyle = palette.borderStroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(contentLeft, footerTop);
    ctx.lineTo(contentRight - stickerReservedW, footerTop);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    // Nama Penulis
    ctx.fillStyle = palette.accent;
    ctx.font = '700 30px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText(
      author.trim() || "Redaksi Musi Jurnal",
      contentLeft,
      footerTop + 26,
      textLimitW
    );

    // Judul Artikel Ringkas (maks 2 baris)
    const cleanTitle = title.trim();
    if (cleanTitle) {
      ctx.fillStyle = palette.textMain;
      ctx.font = '500 22px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
      const titleLines = wrapTextLines(ctx, cleanTitle, textLimitW).slice(0, 2);
      titleLines.forEach((line, idx) => {
        const displayLine =
          idx === 1 && wrapTextLines(ctx, cleanTitle, textLimitW).length > 2
            ? `${line.slice(0, Math.max(0, line.length - 3))}...`
            : line;
        ctx.fillText(displayLine, contentLeft, footerTop + 72 + idx * 30, textLimitW);
      });
    }

    // Watermark domain & sosial media
    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 20px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText(
      "musijurnal.org  •  @musijurnal  •  KEMASS Mesir",
      contentLeft,
      footerTop + footerH - 28,
      textLimitW
    );

    // Stiker Maskot di pojok kanan bawah
    if (sticker !== "none") {
      const stickerImg = assetsRef.current.stickers[sticker];
      const stickerSize = 188;
      const sx = contentRight - stickerSize + 8;
      const sy = footerTop + footerH - stickerSize + 10;

      // Lingkaran halo lembut di belakang stiker
      ctx.save();
      ctx.beginPath();
      ctx.arc(
        sx + stickerSize / 2,
        sy + stickerSize / 2,
        stickerSize * 0.46,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = palette.glowColor;
      ctx.fill();
      ctx.restore();

      if (stickerImg) {
        const aspect =
          stickerImg.naturalWidth && stickerImg.naturalHeight
            ? stickerImg.naturalWidth / stickerImg.naturalHeight
            : 1;
        const drawW = aspect >= 1 ? stickerSize : stickerSize * aspect;
        const drawH = aspect >= 1 ? stickerSize / aspect : stickerSize;
        ctx.drawImage(
          stickerImg,
          sx + (stickerSize - drawW) / 2,
          sy + (stickerSize - drawH) / 2,
          drawW,
          drawH
        );
      }
    }
  }, [ratio, theme, sticker, quote, author, rubricLabel, title]);

  useEffect(() => {
    drawCard();
  }, [drawCard, assetsReady]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const safeSlug = slugify(initialData.slug || title || "kutipan") || "kutipan";
        const ratioKey = ratio.replace(":", "x");
        link.href = url;
        link.download = `musi-kutipan-${ratioKey}-${safeSlug.slice(0, 48)}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setDownloaded(true);
        setTimeout(() => setDownloaded(false), 2500);
      },
      "image/png",
      1
    );
  };

  return (
    <div
      className={`grid gap-6 ${
        compact ? "lg:grid-cols-[minmax(0,1fr)_340px]" : "lg:grid-cols-[minmax(0,1fr)_380px]"
      }`}
    >
      {/* Kontrol Editor Kartu */}
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-ink">
              <ImageIcon className="h-3.5 w-3.5 text-primary" />
              <span>Rasio Ekspor Media Sosial</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(RATIO_CONFIG) as SocialCardRatio[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRatio(key)}
                  className={`rounded-xl border px-2 py-2 text-center transition-colors ${
                    ratio === key
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-ink hover:bg-surface-muted"
                  }`}
                >
                  <div className="text-xs font-bold">{RATIO_CONFIG[key].label}</div>
                  <div
                    className={`text-[10px] ${
                      ratio === key ? "text-primary-foreground/80" : "text-ink-muted"
                    }`}
                  >
                    {RATIO_CONFIG[key].hint}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-ink">
              <Palette className="h-3.5 w-3.5 text-primary" />
              <span>Tema Warna Musi Jurnal</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(THEME_CONFIG) as SocialCardTheme[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTheme(key)}
                  className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2 text-center transition-colors ${
                    theme === key
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border bg-card text-ink hover:bg-surface-muted"
                  }`}
                >
                  <span
                    className="h-4 w-4 rounded-full border border-border-strong"
                    style={{ backgroundColor: THEME_CONFIG[key].bgTop }}
                  />
                  <span className="text-[11px] font-semibold leading-tight">
                    {THEME_CONFIG[key].label.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="social-card-quote"
            className="flex items-center gap-1.5 text-xs font-semibold text-ink"
          >
            <Quote className="h-3.5 w-3.5 text-primary" />
            <span>Teks Kutipan Utama</span>
          </label>
          <Textarea
            id="social-card-quote"
            rows={4}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="Tempel kutipan terbaik atau paragraf penting artikel..."
          />
          <p className="text-[11px] text-ink-muted">
            Mendukung pengetikan Latin maupun teks Arab turots secara otomatis.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="social-card-author"
              className="block text-xs font-semibold text-ink"
            >
              Nama Penulis / Narasumber
            </label>
            <Input
              id="social-card-author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="social-card-rubric"
              className="block text-xs font-semibold text-ink"
            >
              Label Rubrik
            </label>
            <Input
              id="social-card-rubric"
              value={rubricLabel}
              onChange={(e) => setRubricLabel(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="social-card-title"
            className="block text-xs font-semibold text-ink"
          >
            Judul Artikel Rujukan (Opsional)
          </label>
          <Input
            id="social-card-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-ink">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span>Stiker Maskot Musi Jurnal</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {STICKER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSticker(opt.value)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  sticker === opt.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-ink hover:bg-surface-muted"
                }`}
              >
                {opt.value !== "none" && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={`/mascot/${opt.value}.svg`}
                    alt=""
                    width={18}
                    height={18}
                    className="h-4 w-4 object-contain"
                  />
                )}
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-1">
          <Button type="button" onClick={handleDownloadPng} className="w-full sm:w-auto">
            {downloaded ? (
              <>
                <Check className="h-4 w-4" />
                <span>Gambar PNG Berhasil Diunduh</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>Unduh Gambar (PNG)</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Pratinjau Kanvas Langsung */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface-muted/70 p-4">
        <p className="mb-2.5 text-xs font-semibold text-ink-muted">
          Pratinjau Kanvas ({RATIO_CONFIG[ratio].hint} px)
        </p>
        <div className="flex w-full items-center justify-center overflow-hidden rounded-xl border border-border-strong bg-card p-2 shadow-sm">
          <canvas
            ref={canvasRef}
            aria-label="Pratinjau kartu kutipan media sosial Musi Jurnal"
            className="max-h-[430px] w-auto max-w-full rounded-lg object-contain"
          />
        </div>
      </div>
    </div>
  );
}

export function SocialCardModal({
  open,
  onClose,
  prefill,
}: {
  open: boolean;
  onClose: () => void;
  prefill: SocialCardPrefill;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Generator Kartu Kutipan Media Sosial"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-border-strong bg-canvas shadow-float"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Quote className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink">
                Generator Kartu Kutipan Media Sosial
              </h2>
              <p className="text-xs text-ink-muted">
                Ekspor kutipan berwatermark resmi Musi Jurnal KEMASS Mesir ke
                PNG beresolusi penuh.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup generator kartu kutipan"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-muted text-ink hover:bg-border"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <SocialCardGenerator initialData={prefill} />
        </div>
      </div>
    </div>
  );
}
