import React from "react";
import { MessageSquareHeart } from "lucide-react";
import { Mascot } from "@/components/ui/Mascot";
import { BannerSlot } from "@/components/widgets/BannerSlot";
import type { Banner } from "@/types/database.types";

interface ArticleBodyProps {
  content: string;
  midBanner?: Banner | null;
  midBannerError?: string | null;
  hideBanner?: boolean;
}

type ParsedBlock =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "quote"; text: string }
  | { type: "arabic"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "paragraph"; text: string };

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Support **bold** and *italic* inline segments cleanly without dangerouslySetInnerHTML
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={i} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function parseContentBlocks(content: string): ParsedBlock[] {
  const normalized = content
    .replace(/\r\n/g, "\n")
    .replace(/\[arab\]/gi, "\n\n[arab]")
    .replace(/\[\/arab\]/gi, "[/arab]\n\n");

  const rawChunks = normalized
    .split(/\n{2,}/)
    .map((c) => c.trim())
    .filter(Boolean);

  const blocks: ParsedBlock[] = [];

  for (const chunk of rawChunks) {
    if (chunk.startsWith("[arab]") && chunk.endsWith("[/arab]")) {
      blocks.push({
        type: "arabic",
        text: chunk.slice(6, -7).trim(),
      });
      continue;
    }

    if (chunk.startsWith("## ")) {
      blocks.push({ type: "h2", text: chunk.slice(3).trim() });
      continue;
    }

    if (chunk.startsWith("### ")) {
      blocks.push({ type: "h3", text: chunk.slice(4).trim() });
      continue;
    }

    if (chunk.startsWith("> ")) {
      blocks.push({
        type: "quote",
        text: chunk.replace(/^>\s?/gm, "").trim(),
      });
      continue;
    }

    const lines = chunk.split("\n");
    const isList = lines.every(
      (line) => /^\d+\.\s+/.test(line.trim()) || /^[-*]\s+/.test(line.trim())
    );
    if (isList) {
      const ordered = lines.some((line) => /^\d+\.\s+/.test(line.trim()));
      blocks.push({
        type: "list",
        ordered,
        items: lines.map((l) => l.trim().replace(/^(\d+\.|-|\*)\s+/, "")),
      });
      continue;
    }

    blocks.push({ type: "paragraph", text: chunk });
  }

  return blocks;
}

export function ArticleBody({
  content,
  midBanner = null,
  midBannerError = null,
  hideBanner = false,
}: ArticleBodyProps) {
  const blocks = parseContentBlocks(content);
  const midIndex = Math.max(1, Math.floor(blocks.length / 2));

  return (
    <div className="space-y-6 text-base leading-[1.8] text-ink sm:text-[17px]">
      {!hideBanner && blocks.length === 0 && (
        <div className="py-4">
          <BannerSlot
            banner={midBanner}
            slot="article_mid"
            errorMessage={midBannerError}
            compact
          />
        </div>
      )}
      {blocks.map((block, index) => {
        const showBannerAfter = !hideBanner && index === midIndex - 1;

        let rendered: React.ReactNode = null;

        switch (block.type) {
          case "h2":
            rendered = (
              <h2 className="pt-4 text-2xl font-bold tracking-tight text-ink">
                {block.text}
              </h2>
            );
            break;
          case "h3":
            rendered = (
              <h3 className="pt-2 text-xl font-bold tracking-tight text-ink">
                {block.text}
              </h3>
            );
            break;
          case "quote":
            rendered = (
              <blockquote className="rounded-r-xl border-l-4 border-primary bg-surface-muted/70 px-5 py-4 text-base italic leading-relaxed text-ink">
                {renderInlineFormatting(block.text)}
              </blockquote>
            );
            break;
          case "arabic":
            rendered = (
              <div className="my-6 rounded-2xl border border-border-strong bg-surface-muted/75 px-5 py-5 sm:px-7">
                <p
                  lang="ar"
                  dir="rtl"
                  className="arabic-turots-block text-ink"
                >
                  {block.text}
                </p>
              </div>
            );
            break;
          case "list":
            rendered = block.ordered ? (
              <ol className="list-decimal space-y-2.5 pl-6 text-ink">
                {block.items.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {renderInlineFormatting(item)}
                  </li>
                ))}
              </ol>
            ) : (
              <ul className="list-disc space-y-2.5 pl-6 text-ink">
                {block.items.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {renderInlineFormatting(item)}
                  </li>
                ))}
              </ul>
            );
            break;
          default:
            rendered = (
              <p className="max-w-prose leading-[1.8] text-ink/95">
                {renderInlineFormatting(block.text)}
              </p>
            );
        }

        return (
          <React.Fragment key={index}>
            {rendered}
            {showBannerAfter && (
              <div className="py-4">
                <BannerSlot
                  banner={midBanner}
                  slot="article_mid"
                  errorMessage={midBannerError}
                  compact
                />
              </div>
            )}
          </React.Fragment>
        );
      })}

      {/* Penutup Artikel & Ajakan Berdiskusi dengan Maskot */}
      {!hideBanner && (
      <aside
        aria-label="Ajakan berdiskusi di kolom komentar"
        className="mt-8 flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface-muted/75 p-5 text-center shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-6 sm:text-left"
      >
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <Mascot
            expression="affectionate-book-hug"
            size="md"
            interactive
            alt="Maskot Musi Jurnal mengajak pembaca berdiskusi hangat"
          />
          <div className="space-y-1">
            <p className="text-base font-bold text-ink">
              Punya sudut pandang atau pertanyaan lanjutan?
            </p>
            <p className="max-w-lg text-sm leading-relaxed text-ink-muted">
              Mari hidupkan dialektika literasi warga KEMASS. Sampaikan tanggapan,
              pengalaman, atau catatan kitab Anda di kolom komentar di bawah ini.
            </p>
          </div>
        </div>
        <a
          href="#comments-section"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-primary/30 bg-card px-4 text-sm font-semibold text-primary transition-[background-color,border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-primary hover:bg-primary-soft"
        >
          <MessageSquareHeart className="h-4 w-4" />
          <span>Ikut Berdiskusi</span>
        </a>
      </aside>
      )}
    </div>
  );
}
