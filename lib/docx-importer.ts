export interface DocxImportStats {
  paragraphs: number;
  headings: number;
  quotes: number;
  arabicBlocks: number;
  lists: number;
  ignoredImages: number;
  words: number;
}

export interface DocxImportResult {
  extractedTitle: string | null;
  content: string;
  rawHtml: string;
  stats: DocxImportStats;
  warnings: string[];
}

interface ParsedDocBlock {
  kind: "h1" | "h2" | "h3" | "quote" | "arabic" | "list" | "paragraph";
  plainText: string;
  formattedText: string;
}

const MAX_DOCX_BYTES = 15 * 1024 * 1024; // 15 MB

const ARABIC_LETTER_RE =
  /[\u0621-\u064A\u066E-\u06D3\u06D5\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const LATIN_LETTER_RE = /[A-Za-z\u00C0-\u024F]/g;

export function isArabicBlockText(text: string): boolean {
  const cleaned = text
    .replace(/\[\/?arab\]/gi, " ")
    .replace(/[*_`>#]/g, " ")
    .trim();
  if (!cleaned) return false;

  const arabicMatches = cleaned.match(ARABIC_LETTER_RE) ?? [];
  const latinMatches = cleaned.match(LATIN_LETTER_RE) ?? [];
  const arabicCount = arabicMatches.length;
  const latinCount = latinMatches.length;

  if (arabicCount === 0) return false;
  if (latinCount === 0 && arabicCount >= 2) return true;
  return arabicCount >= 4 && arabicCount / (arabicCount + latinCount) >= 0.72;
}

function normalizeWhitespace(input: string): string {
  return input.replace(/\uFEFF/g, "").replace(/\u00A0/g, " ");
}

function wrapInlineToken(
  raw: string,
  marker: "**" | "*"
): string {
  if (!raw.trim()) return raw;
  const leading = raw.match(/^\s*/)?.[0] ?? "";
  const trailing = raw.match(/\s*$/)?.[0] ?? "";
  const core = raw.slice(leading.length, raw.length - trailing.length);
  if (!core) return raw;
  // Avoid wrapping if inner already uses asterisk formatting cleanly
  if (core.includes("*")) {
    return raw;
  }
  return `${leading}${marker}${core}${marker}${trailing}`;
}

function serializeInlineNodes(
  node: Node,
  options: { allowMarkdown: boolean; inBold?: boolean; inItalic?: boolean }
): string {
  if (node.nodeType === 3 /* TEXT_NODE */) {
    const raw = normalizeWhitespace(node.nodeValue ?? "");
    return raw.replace(/[ \t\r\n]+/g, " ");
  }

  if (node.nodeType !== 1 /* ELEMENT_NODE */) {
    return "";
  }

  const el = node as Element;
  const tag = el.tagName.toUpperCase();

  if (tag === "BR") {
    return "\n";
  }

  if (tag === "IMG") {
    return "";
  }

  if (tag === "STRONG" || tag === "B") {
    const inner = Array.from(el.childNodes)
      .map((child) =>
        serializeInlineNodes(child, { ...options, inBold: true })
      )
      .join("");
    if (!options.allowMarkdown || options.inBold || options.inItalic) {
      return inner;
    }
    return wrapInlineToken(inner, "**");
  }

  if (tag === "EM" || tag === "I") {
    const inner = Array.from(el.childNodes)
      .map((child) =>
        serializeInlineNodes(child, { ...options, inItalic: true })
      )
      .join("");
    if (!options.allowMarkdown || options.inItalic || options.inBold) {
      return inner;
    }
    return wrapInlineToken(inner, "*");
  }

  return Array.from(el.childNodes)
    .map((child) => serializeInlineNodes(child, options))
    .join("");
}

function cleanBlockLines(raw: string): string {
  return raw
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function stripExplicitArabWrapper(text: string): string {
  return text.replace(/^\[arab\]\s*/i, "").replace(/\s*\[\/arab\]$/i, "").trim();
}

function collectBlocksFromElement(
  container: Element,
  blocks: ParsedDocBlock[]
) {
  for (const node of Array.from(container.childNodes)) {
    if (node.nodeType === 3 /* TEXT_NODE */) {
      const txt = cleanBlockLines(normalizeWhitespace(node.nodeValue ?? ""));
      if (!txt) continue;
      if (isArabicBlockText(txt)) {
        const cleanArab = stripExplicitArabWrapper(txt);
        blocks.push({
          kind: "arabic",
          plainText: cleanArab,
          formattedText: `[arab]${cleanArab}[/arab]`,
        });
      } else {
        blocks.push({
          kind: "paragraph",
          plainText: txt,
          formattedText: txt,
        });
      }
      continue;
    }

    if (node.nodeType !== 1 /* ELEMENT_NODE */) continue;
    const el = node as Element;
    const tag = el.tagName.toUpperCase();

    if (tag === "IMG") {
      continue;
    }

    if (tag === "H1" || tag === "H2" || tag === "H3" || tag === "H4" || tag === "H5" || tag === "H6") {
      const plain = cleanBlockLines(
        serializeInlineNodes(el, { allowMarkdown: false })
      );
      if (!plain) continue;

      if (el.classList.contains("mj-arabic") || isArabicBlockText(plain)) {
        const cleanArab = stripExplicitArabWrapper(plain);
        blocks.push({
          kind: "arabic",
          plainText: cleanArab,
          formattedText: `[arab]${cleanArab}[/arab]`,
        });
        continue;
      }

      if (tag === "H1") {
        blocks.push({
          kind: "h1",
          plainText: plain,
          formattedText: `## ${plain}`,
        });
      } else if (tag === "H2") {
        blocks.push({
          kind: "h2",
          plainText: plain,
          formattedText: `## ${plain}`,
        });
      } else {
        blocks.push({
          kind: "h3",
          plainText: plain,
          formattedText: `### ${plain}`,
        });
      }
      continue;
    }

    if (tag === "BLOCKQUOTE") {
      const quoteLines: string[] = [];
      const quotePlainParts: string[] = [];

      const innerPs = Array.from(el.children).filter((child) =>
        ["P", "H1", "H2", "H3", "H4", "H5", "H6", "DIV"].includes(
          child.tagName.toUpperCase()
        )
      );

      if (innerPs.length > 0) {
        for (const p of innerPs) {
          const pPlain = cleanBlockLines(
            serializeInlineNodes(p, { allowMarkdown: false })
          );
          const pFormatted = cleanBlockLines(
            serializeInlineNodes(p, { allowMarkdown: true })
          );
          if (pPlain) quotePlainParts.push(pPlain);
          if (pFormatted) {
            for (const sub of pFormatted.split("\n")) {
              if (sub.trim()) quoteLines.push(sub.trim());
            }
          }
        }
      } else {
        const rawPlain = cleanBlockLines(
          serializeInlineNodes(el, { allowMarkdown: false })
        );
        const rawFormatted = cleanBlockLines(
          serializeInlineNodes(el, { allowMarkdown: true })
        );
        if (rawPlain) quotePlainParts.push(rawPlain);
        if (rawFormatted) {
          for (const sub of rawFormatted.split("\n")) {
            if (sub.trim()) quoteLines.push(sub.trim());
          }
        }
      }

      const fullPlain = quotePlainParts.join("\n").trim();
      if (!fullPlain || quoteLines.length === 0) continue;

      if (
        el.classList.contains("mj-arabic") ||
        /^\[arab\][\s\S]*\[\/arab\]$/i.test(fullPlain) ||
        isArabicBlockText(fullPlain)
      ) {
        const cleanArab = stripExplicitArabWrapper(fullPlain);
        blocks.push({
          kind: "arabic",
          plainText: cleanArab,
          formattedText: `[arab]${cleanArab}[/arab]`,
        });
      } else {
        blocks.push({
          kind: "quote",
          plainText: fullPlain,
          formattedText: quoteLines.map((line) => `> ${line}`).join("\n"),
        });
      }
      continue;
    }

    if (tag === "OL" || tag === "UL") {
      const isOrdered = tag === "OL";
      const listItems = Array.from(el.children).filter(
        (c) => c.tagName.toUpperCase() === "LI"
      );
      const formattedLines: string[] = [];
      const plainLines: string[] = [];

      listItems.forEach((li, idx) => {
        const itemPlain = cleanBlockLines(
          serializeInlineNodes(li, { allowMarkdown: false })
        ).replace(/\n/g, " ");
        const itemFormatted = cleanBlockLines(
          serializeInlineNodes(li, { allowMarkdown: true })
        ).replace(/\n/g, " ");
        if (!itemFormatted) return;
        plainLines.push(itemPlain);
        formattedLines.push(
          isOrdered ? `${idx + 1}. ${itemFormatted}` : `- ${itemFormatted}`
        );
      });

      if (formattedLines.length > 0) {
        blocks.push({
          kind: "list",
          plainText: plainLines.join("\n"),
          formattedText: formattedLines.join("\n"),
        });
      }
      continue;
    }

    if (tag === "TABLE") {
      const rows = Array.from(el.querySelectorAll("tr"));
      const rowLines: string[] = [];
      const plainRows: string[] = [];

      for (const tr of rows) {
        const cells = Array.from(tr.children)
          .filter((c) => {
            const ct = c.tagName.toUpperCase();
            return ct === "TD" || ct === "TH";
          })
          .map((cell) =>
            cleanBlockLines(
              serializeInlineNodes(cell, { allowMarkdown: false })
            ).replace(/\n/g, " ")
          )
          .filter(Boolean);
        if (cells.length > 0) {
          const line = cells.join(" — ");
          plainRows.push(line);
          rowLines.push(`- ${line}`);
        }
      }

      if (rowLines.length > 0) {
        blocks.push({
          kind: "list",
          plainText: plainRows.join("\n"),
          formattedText: rowLines.join("\n"),
        });
      }
      continue;
    }

    if (tag === "P") {
      const plain = cleanBlockLines(
        serializeInlineNodes(el, { allowMarkdown: false })
      );
      if (!plain) continue;

      const explicitArab = /^\[arab\][\s\S]*\[\/arab\]$/i.test(plain);
      if (
        explicitArab ||
        el.classList.contains("mj-arabic") ||
        isArabicBlockText(plain)
      ) {
        const cleanArab = stripExplicitArabWrapper(plain);
        blocks.push({
          kind: "arabic",
          plainText: cleanArab,
          formattedText: `[arab]${cleanArab}[/arab]`,
        });
        continue;
      }

      const formatted = cleanBlockLines(
        serializeInlineNodes(el, { allowMarkdown: true })
      );

      if (plain.startsWith("> ")) {
        const quoteLines = formatted
          .split("\n")
          .map((l) => (l.startsWith("> ") ? l : `> ${l}`));
        blocks.push({
          kind: "quote",
          plainText: plain.replace(/^>\s?/gm, "").trim(),
          formattedText: quoteLines.join("\n"),
        });
        continue;
      }

      blocks.push({
        kind: "paragraph",
        plainText: plain,
        formattedText: formatted || plain,
      });
      continue;
    }

    // Recurse into generic wrapper containers (div, section, article, span wrappers)
    if (el.children.length > 0) {
      collectBlocksFromElement(el, blocks);
    } else {
      const fallbackText = cleanBlockLines(
        serializeInlineNodes(el, { allowMarkdown: true })
      );
      const fallbackPlain = cleanBlockLines(
        serializeInlineNodes(el, { allowMarkdown: false })
      );
      if (!fallbackPlain) continue;
      if (isArabicBlockText(fallbackPlain)) {
        const cleanArab = stripExplicitArabWrapper(fallbackPlain);
        blocks.push({
          kind: "arabic",
          plainText: cleanArab,
          formattedText: `[arab]${cleanArab}[/arab]`,
        });
      } else {
        blocks.push({
          kind: "paragraph",
          plainText: fallbackPlain,
          formattedText: fallbackText || fallbackPlain,
        });
      }
    }
  }
}

function capTitleLength(raw: string, maxLen = 150): string {
  const clean = raw.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  return (lastSpace > 40 ? slice.slice(0, lastSpace) : slice).trim();
}

export function convertDocxHtmlToArticle(
  html: string,
  options?: { titleIsEmpty?: boolean }
): Omit<DocxImportResult, "rawHtml" | "warnings"> & { ignoredImages: number } {
  if (typeof DOMParser === "undefined") {
    throw new Error("DOMParser tidak tersedia pada lingkungan ini.");
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html || "", "text/html");
  const rawBlocks: ParsedDocBlock[] = [];
  const ignoredImages = doc.body.querySelectorAll("img").length;

  collectBlocksFromElement(doc.body, rawBlocks);

  let extractedTitle: string | null = null;
  let bodyBlocks = [...rawBlocks];

  if (options?.titleIsEmpty !== false && rawBlocks.length > 0) {
    // 1. Prefer heading pertama di awal dokumen (atau setelah Basmalah / pembuka Arab)
    const firstNonArabicIdx = rawBlocks.findIndex((b) => b.kind !== "arabic");
    const firstHeadingIdx = rawBlocks.findIndex(
      (b) => b.kind === "h1" || b.kind === "h2" || b.kind === "h3"
    );

    if (
      firstHeadingIdx !== -1 &&
      (firstHeadingIdx === 0 ||
        (firstHeadingIdx === 1 && rawBlocks[0].kind === "arabic"))
    ) {
      const headingBlock = rawBlocks[firstHeadingIdx];
      extractedTitle = capTitleLength(headingBlock.plainText);
      if (rawBlocks.length > 1) {
        bodyBlocks = rawBlocks.filter((_, idx) => idx !== firstHeadingIdx);
      }
    } else if (firstNonArabicIdx !== -1 && firstNonArabicIdx <= 1) {
      const firstBlock = rawBlocks[firstNonArabicIdx];
      const lines = firstBlock.plainText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const firstLine = lines[0] ?? firstBlock.plainText;

      if (
        firstBlock.kind === "paragraph" &&
        lines.length === 1 &&
        firstLine.length <= 150 &&
        rawBlocks.length > 1
      ) {
        extractedTitle = firstLine;
        bodyBlocks = rawBlocks.filter((_, idx) => idx !== firstNonArabicIdx);
      } else if (firstBlock.kind === "paragraph" && lines.length > 1 && firstLine.length <= 150) {
        extractedTitle = firstLine;
        const remainingFormatted = firstBlock.formattedText
          .split("\n")
          .slice(1)
          .join("\n")
          .trim();
        if (remainingFormatted) {
          bodyBlocks = rawBlocks.map((b, idx) =>
            idx === firstNonArabicIdx
              ? { ...b, formattedText: remainingFormatted }
              : b
          );
        }
      } else {
        extractedTitle = capTitleLength(firstLine, 120);
      }
    } else {
      extractedTitle = capTitleLength(rawBlocks[0].plainText, 120);
    }
  }

  const content = bodyBlocks
    .map((b) => b.formattedText.trim())
    .filter(Boolean)
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const stats: DocxImportStats = {
    paragraphs: bodyBlocks.filter((b) => b.kind === "paragraph").length,
    headings: bodyBlocks.filter(
      (b) => b.kind === "h1" || b.kind === "h2" || b.kind === "h3"
    ).length,
    quotes: bodyBlocks.filter((b) => b.kind === "quote").length,
    arabicBlocks: bodyBlocks.filter((b) => b.kind === "arabic").length,
    lists: bodyBlocks.filter((b) => b.kind === "list").length,
    ignoredImages,
    words: content
      ? content
          .replace(/\[\/?arab\]/gi, " ")
          .replace(/[#>*`\-]/g, " ")
          .trim()
          .split(/\s+/)
          .filter(Boolean).length
      : 0,
  };

  return {
    extractedTitle,
    content,
    stats,
    ignoredImages,
  };
}

export async function importDocxFile(
  file: File,
  options?: { titleIsEmpty?: boolean }
): Promise<DocxImportResult> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith(".doc")) {
    throw new Error(
      "Format .doc (Word lama 97–2003) belum didukung. Simpan ulang berkas sebagai .docx di Microsoft Word atau Google Docs lalu coba kembali."
    );
  }

  if (!lowerName.endsWith(".docx")) {
    throw new Error("Berkas harus berformat Microsoft Word (.docx).");
  }

  if (file.size === 0) {
    throw new Error("Berkas .docx tampak kosong.");
  }

  if (file.size > MAX_DOCX_BYTES) {
    throw new Error("Ukuran berkas .docx melebihi batas maksimal 15 MB.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const mammothModule = await import("mammoth");
  const mammoth =
    (mammothModule as unknown as { default?: typeof mammothModule }).default ??
    mammothModule;

  const result = await mammoth.convertToHtml(
    { arrayBuffer },
    {
      styleMap: [
        "p[style-name='Title'] => h1:fresh",
        "p[style-name='Judul'] => h1:fresh",
        "p[style-name='Subtitle'] => h2:fresh",
        "p[style-name='Subjudul'] => h2:fresh",
        "p[style-name='Heading 1'] => h1:fresh",
        "p[style-name='Heading 2'] => h2:fresh",
        "p[style-name='Heading 3'] => h3:fresh",
        "p[style-name='Heading 4'] => h3:fresh",
        "p[style-name='Heading 5'] => h3:fresh",
        "p[style-name='Tajuk 1'] => h1:fresh",
        "p[style-name='Tajuk 2'] => h2:fresh",
        "p[style-name='Tajuk 3'] => h3:fresh",
        "p[style-name='Quote'] => blockquote:fresh",
        "p[style-name='Intense Quote'] => blockquote:fresh",
        "p[style-name='Block Text'] => blockquote:fresh",
        "p[style-name='Kutipan'] => blockquote:fresh",
        "p[style-name='arabic'] => p.mj-arabic:fresh",
        "p[style-name='Arabic'] => p.mj-arabic:fresh",
        "p[style-name='Arab'] => p.mj-arabic:fresh",
      ],
      ignoreEmptyParagraphs: true,
      convertImage: mammoth.images.imgElement(async () => ({
        src: "",
      })),
    }
  );

  const parsed = convertDocxHtmlToArticle(result.value, options);

  if (!parsed.content && !parsed.extractedTitle) {
    throw new Error(
      "Tidak ada teks yang dapat diekstrak dari berkas .docx ini. Pastikan isi dokumen tidak hanya berupa gambar hasil pindai."
    );
  }

  const warnings: string[] = [];
  if (parsed.ignoredImages > 0) {
    warnings.push(
      `${parsed.ignoredImages} gambar di dalam dokumen Word dilewati — unggah foto sampul utama melalui panel Foto Sampul.`
    );
  }

  return {
    extractedTitle: parsed.extractedTitle,
    content: parsed.content,
    rawHtml: result.value,
    stats: parsed.stats,
    warnings,
  };
}
