"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  FileUp,
  Languages,
  Lock,
  Quote,
  RotateCcw,
  Save,
  ShieldAlert,
  Unlock,
} from "lucide-react";
import { SocialCardModal } from "@/components/admin/SocialCardGenerator";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { MascotLoader } from "@/components/ui/MascotLoader";
import { importDocxFile, type DocxImportResult } from "@/lib/docx-importer";
import {
  estimateReadingTime,
  getArticleHref,
  getRubricLabel,
  slugify,
} from "@/lib/utils";
import type {
  Article,
  ArticleRubric,
  ArticleStatus,
  Profile,
} from "@/types/database.types";

interface ArticleEditorFormProps {
  actor: Profile;
  initialArticle?: Article | null;
}

const RUBRIC_OPTIONS: { value: ArticleRubric; label: string }[] = [
  { value: "news", label: "Kabar KEMASS — Musi News" },
  { value: "report", label: "Kabar KEMASS — Musi Report" },
  { value: "feature", label: "Cerita & Wacana — Musi Feature" },
  { value: "opinion", label: "Cerita & Wacana — Musi Opinion" },
  { value: "beasiswa", label: "Musi Info — Beasiswa" },
  { value: "lomba", label: "Musi Info — Lomba" },
  { value: "akademik", label: "Musi Info — Akademik Al-Azhar" },
  { value: "panduan", label: "Musi Info — Panduan Masisir" },
];

const SAMPLE_COVERS = [
  { label: "Masjid Al-Azhar", url: "/images/hero-al-azhar.jpg" },
  { label: "Diskusi Pelajar Kairo", url: "/images/report-cairo-study.jpg" },
  { label: "Kitab Turots", url: "/images/wacana-turots.jpg" },
  { label: "Senja Sungai Nil", url: "/images/info-cairo-nile.jpg" },
  { label: "Songket & Literasi", url: "/images/banner-songket-literasi.jpg" },
];

export function ArticleEditorForm({
  actor,
  initialArticle,
}: ArticleEditorFormProps) {
  const router = useRouter();
  const isAdmin = actor.role === "admin";
  const isEdit = Boolean(initialArticle?.id);

  const [title, setTitle] = useState(initialArticle?.title ?? "");
  const [slug, setSlug] = useState(initialArticle?.slug ?? "");
  const [rubric, setRubric] = useState<ArticleRubric>(
    initialArticle?.rubric ?? "news"
  );
  const [excerpt, setExcerpt] = useState(initialArticle?.excerpt ?? "");
  const [content, setContent] = useState(initialArticle?.content ?? "");
  const [coverImageUrl, setCoverImageUrl] = useState(
    initialArticle?.cover_image_url ?? "/images/hero-al-azhar.jpg"
  );
  const [coverCaption, setCoverCaption] = useState(
    initialArticle?.cover_caption ?? ""
  );

  // RBAC: Staff terkunci ke actor.full_name; Admin bebas override
  const [authorDisplayName, setAuthorDisplayName] = useState(
    isAdmin
      ? initialArticle?.author_display_name ?? actor.full_name
      : actor.full_name
  );
  const [authorAffiliation, setAuthorAffiliation] = useState(
    initialArticle?.author_affiliation ?? actor.affiliation
  );
  const [status, setStatus] = useState<ArticleStatus>(
    initialArticle?.status ?? "draft"
  );
  const [isFeatured, setIsFeatured] = useState(
    initialArticle?.is_featured ?? false
  );
  const [isBreaking, setIsBreaking] = useState(
    initialArticle?.is_breaking ?? false
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [socialCardOpen, setSocialCardOpen] = useState(false);

  const docxInputRef = useRef<HTMLInputElement>(null);
  const [docxImporting, setDocxImporting] = useState(false);
  const [docxDragging, setDocxDragging] = useState(false);
  const [docxError, setDocxError] = useState<string | null>(null);
  const [docxSummary, setDocxSummary] = useState<{
    fileName: string;
    filledTitle: boolean;
    result: DocxImportResult;
    previous: { title: string; slug: string; content: string };
  } | null>(null);

  const estimatedMinutes = estimateReadingTime(content);

  const handleDocxFile = async (selectedFile: File | null | undefined) => {
    if (!selectedFile) return;

    setDocxError(null);
    setDocxImporting(true);

    try {
      const titleWasEmpty = title.trim().length === 0;
      const imported = await importDocxFile(selectedFile, {
        titleIsEmpty: titleWasEmpty,
      });

      const previousSnapshot = {
        title,
        slug,
        content,
      };

      const filledTitle = Boolean(titleWasEmpty && imported.extractedTitle);
      if (filledTitle && imported.extractedTitle) {
        setTitle(imported.extractedTitle);
        if (!isEdit || !slug.trim()) {
          setSlug(slugify(imported.extractedTitle));
        }
      }

      if (imported.content) {
        setContent(imported.content);
      }

      setDocxSummary({
        fileName: selectedFile.name,
        filledTitle,
        result: imported,
        previous: previousSnapshot,
      });
    } catch (err) {
      console.error("[ArticleEditor][DocxImport] Gagal mengekstrak berkas .docx:", err);
      setDocxError(
        err instanceof Error
          ? err.message
          : "Gagal membaca berkas Word (.docx). Pastikan berkas tidak rusak atau terproteksi kata sandi."
      );
    } finally {
      setDocxImporting(false);
      if (docxInputRef.current) {
        docxInputRef.current.value = "";
      }
    }
  };

  const handleUndoDocxImport = () => {
    if (!docxSummary) return;
    setTitle(docxSummary.previous.title);
    setSlug(docxSummary.previous.slug);
    setContent(docxSummary.previous.content);
    setDocxSummary(null);
    setDocxError(null);
  };

  const insertArabicTurotsTemplate = () => {
    const snippet = `\n\n[arab]طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ[/arab]\n\n`;
    setContent((prev) => `${prev}${snippet}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);
    setSaving(true);

    try {
      const res = await fetch("/api/admin/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: initialArticle?.id,
          title,
          slug: slug || slugify(title),
          excerpt,
          content,
          rubric,
          cover_image_url: coverImageUrl,
          cover_caption: coverCaption,
          author_display_name: isAdmin ? authorDisplayName : actor.full_name,
          author_affiliation: authorAffiliation,
          is_featured: isFeatured,
          is_breaking: isBreaking,
          status,
        }),
      });

      const payload = (await res.json()) as {
        error?: string;
        article?: Article;
      };

      if (!res.ok || !payload.article) {
        setError(payload.error || "Gagal menyimpan artikel.");
        return;
      }

      setSavedNotice("Artikel berhasil disimpan.");

      // Kirim Web Push Notification otomatis jika artikel dipublikasikan
      if (status === "published" && (!isEdit || initialArticle?.status !== "published")) {
        try {
          const targetUrl = getArticleHref(payload.article.section, payload.article.slug);
          await fetch("/api/notifications/broadcast", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: payload.article.title,
              excerpt: payload.article.excerpt,
              url: targetUrl,
              slug: payload.article.slug,
            }),
          });
          setSavedNotice("Artikel berhasil disimpan & notifikasi warta disiarkan.");
        } catch (pushErr) {
          console.warn("[Broadcast Article] Pengiriman notifikasi web push gagal:", pushErr);
        }
      }

      if (!isEdit) {
        router.push(`/admin/articles/${payload.article.id}/edit`);
      } else {
        router.refresh();
      }
    } catch {
      setError("Terjadi gangguan koneksi saat menyimpan artikel.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">
            {isEdit ? "Sunting Artikel" : "Tulis Artikel Baru"}
          </h1>
          <p className="text-sm text-ink-muted">
            Estimasi waktu baca otomatis: {estimatedMinutes} menit
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSocialCardOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3.5 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Quote className="h-4 w-4 text-primary" />
            <span>Buat Kartu Kutipan</span>
          </button>
          {initialArticle?.status === "published" && (
            <a
              href={getArticleHref(initialArticle.section, initialArticle.slug)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-ink hover:bg-surface-muted"
            >
              Buka Tautan Terbit
            </a>
          )}
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" />
            <span>{saving ? "Menyimpan..." : "Simpan Artikel"}</span>
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-800 dark:text-red-300"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Import dari Berkas Word (.docx) */}
      <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="art-docx-import"
            className="flex items-center gap-2 text-sm font-bold text-ink"
          >
            <FileText className="h-4 w-4 text-primary" />
            <span>Import dari Berkas Word (.docx)</span>
          </label>
          <span className="text-xs text-ink-muted">
            Mendukung heading, paragraf, kutipan blockquote, daftar, &amp; teks Arab turots
          </span>
        </div>

        <label
          htmlFor="art-docx-import"
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!docxImporting) setDocxDragging(true);
          }}
          onDragEnter={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!docxImporting) setDocxDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setDocxDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setDocxDragging(false);
            if (docxImporting) return;
            const dropped = e.dataTransfer.files?.[0];
            void handleDocxFile(dropped);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-[background-color,border-color,box-shadow] duration-200 sm:flex-row sm:justify-between sm:text-left ${
            docxDragging
              ? "animate-docx-border-pulse border-accent bg-accent-soft/55 ring-2 ring-accent/35"
              : "border-border-strong bg-surface-muted/50 hover:border-primary/60 hover:bg-surface-muted"
          } ${docxImporting ? "pointer-events-none border-primary/40 bg-primary-soft/20" : ""}`}
        >
          {docxImporting ? (
            <MascotLoader
              expression="thinking"
              size="sm"
              compact
              text="Membaca & mengekstrak struktur berkas Word (.docx)..."
              className="w-full justify-center sm:justify-start"
            />
          ) : (
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
                  docxDragging
                    ? "bg-accent text-accent-foreground"
                    : "bg-primary-soft text-primary"
                }`}
              >
                <FileUp className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-ink">
                  {docxDragging
                    ? "Lepaskan berkas .docx untuk langsung diimpor"
                    : "Seret berkas .docx ke sini atau klik untuk memilih file"}
                </p>
                <p className="text-xs text-ink-muted">
                  Heading atau baris pertama mengisi Judul (bila kosong), lalu isi dokumen otomatis masuk ke editor konten.
                </p>
              </div>
            </div>
          )}

          {!docxImporting && (
            <span className="inline-flex shrink-0 items-center rounded-lg border border-border-strong bg-card px-3 py-1.5 text-xs font-semibold text-ink shadow-sm">
              Pilih Berkas .docx
            </span>
          )}

          <input
            ref={docxInputRef}
            id="art-docx-import"
            type="file"
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            disabled={docxImporting}
            onChange={(e) => {
              const selected = e.target.files?.[0];
              void handleDocxFile(selected);
            }}
            className="sr-only"
          />
        </label>

        {docxError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-800 dark:text-red-300 sm:text-sm"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{docxError}</span>
          </div>
        )}

        {docxSummary && (
          <div
            role="status"
            className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-900 dark:text-emerald-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>
                  Berhasil mengimpor{" "}
                  <strong className="underline decoration-emerald-500/40 underline-offset-2">
                    {docxSummary.fileName}
                  </strong>
                  {docxSummary.filledTitle
                    ? " (Judul & konten terisi otomatis)"
                    : " (Konten terisi otomatis; judul yang sudah ada dipertahankan)"}
                </span>
              </div>
              <button
                type="button"
                onClick={handleUndoDocxImport}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-600/30 bg-card px-2.5 py-1 text-xs font-semibold text-ink hover:bg-surface-muted"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Kembalikan naskah sebelumnya</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="neutral">
                {docxSummary.result.stats.words} kata
              </Badge>
              <Badge variant="neutral">
                {docxSummary.result.stats.paragraphs} paragraf
              </Badge>
              {docxSummary.result.stats.headings > 0 && (
                <Badge variant="neutral">
                  {docxSummary.result.stats.headings} subjudul
                </Badge>
              )}
              {docxSummary.result.stats.quotes > 0 && (
                <Badge variant="neutral">
                  {docxSummary.result.stats.quotes} kutipan
                </Badge>
              )}
              {docxSummary.result.stats.arabicBlocks > 0 && (
                <Badge variant="accent">
                  {docxSummary.result.stats.arabicBlocks} blok Arab [arab]
                </Badge>
              )}
              {docxSummary.result.stats.lists > 0 && (
                <Badge variant="neutral">
                  {docxSummary.result.stats.lists} daftar
                </Badge>
              )}
            </div>

            {docxSummary.result.warnings.length > 0 && (
              <p className="text-[11px] text-amber-800 dark:text-amber-300">
                Catatan: {docxSummary.result.warnings.join(" ")}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Kolom Editor Utama */}
        <div className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
          <div className="space-y-1.5">
            <label htmlFor="art-title" className="block text-sm font-semibold text-ink">
              Judul Artikel
            </label>
            <Input
              id="art-title"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!isEdit) setSlug(slugify(e.target.value));
              }}
              placeholder="Tuliskan judul berita atau wacana..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="art-slug" className="block text-sm font-semibold text-ink">
                Slug URL
              </label>
              <Input
                id="art-slug"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="otomatis-dari-judul"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="art-rubric" className="block text-sm font-semibold text-ink">
                Rubrik Publikasi
              </label>
              <Select
                id="art-rubric"
                value={rubric}
                onChange={(e) => setRubric(e.target.value as ArticleRubric)}
              >
                {RUBRIC_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="art-excerpt" className="block text-sm font-semibold text-ink">
              Ringkasan / Lead Berita
            </label>
            <Textarea
              id="art-excerpt"
              required
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan singkat yang muncul di kartu beranda dan hasil pencarian..."
            />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="art-content" className="block text-sm font-semibold text-ink">
                Isi Artikel (Mendukung Heading `##`, Kutipan `&gt;`, & Blok Arab Turots)
              </label>
              <button
                type="button"
                onClick={insertArabicTurotsTemplate}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-muted px-3 py-1 text-xs font-semibold text-ink hover:border-primary/40 hover:text-primary"
              >
                <Languages className="h-3.5 w-3.5 text-primary" />
                <span>Sisipkan Blok Arab Turots</span>
              </button>
            </div>
            <Textarea
              id="art-content"
              required
              rows={15}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tulis isi artikel di sini. Bungkus teks Arab dengan [arab]...[/arab] agar tampil 1.25x lebih besar dengan line-height 2.2."
            />
          </div>
        </div>

        {/* Sidebar Meta & RBAC Author Control */}
        <div className="space-y-5">
          {/* RBAC Author Box */}
          <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-ink">Atribusi Penulis</h2>
              {isAdmin ? (
                <Badge variant="accent">
                  <Unlock className="h-3 w-3" />
                  <span>Override Admin</span>
                </Badge>
              ) : (
                <Badge variant="neutral">
                  <Lock className="h-3 w-3" />
                  <span>Terkunci (Staf)</span>
                </Badge>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="art-author-name"
                className="block text-xs font-semibold text-ink"
              >
                Nama Tampil Penulis (`author_display_name`)
              </label>
              <Input
                id="art-author-name"
                value={isAdmin ? authorDisplayName : actor.full_name}
                onChange={(e) => setAuthorDisplayName(e.target.value)}
                disabled={!isAdmin}
                readOnly={!isAdmin}
                aria-readonly={!isAdmin}
              />
              <p className="text-[11px] leading-relaxed text-ink-muted">
                {isAdmin
                  ? "Hak Super Admin aktif: Anda dapat menyunting nama penulis untuk kontributor tamu atau kurasi warga."
                  : "Peran Staf: Kolom nama penulis terkunci otomatis sesuai identitas akun staf Anda dan dijaga oleh server."}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="art-author-aff"
                className="block text-xs font-semibold text-ink"
              >
                Afiliasi Penulis (`author_affiliation`)
              </label>
              <Input
                id="art-author-aff"
                value={authorAffiliation}
                onChange={(e) => setAuthorAffiliation(e.target.value)}
                placeholder="Contoh: Fakultas Ushuluddin / KEMASS Mesir"
              />
            </div>
          </div>

          {/* Publikasi & Sorotan */}
          <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-card">
            <h2 className="text-sm font-bold text-ink">Status & Penempatan</h2>

            <div className="space-y-1.5">
              <label htmlFor="art-status" className="block text-xs font-semibold text-ink">
                Status Terbit
              </label>
              <Select
                id="art-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ArticleStatus)}
              >
                <option value="draft">Draf (Belum Tayang)</option>
                <option value="published">Terbit (Publik)</option>
                <option value="archived">Arsip</option>
              </Select>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-ink">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-border-strong accent-primary"
              />
              <span>Jadikan Liputan Utama (Hero Bento)</span>
            </label>

            <label className="flex items-center gap-2.5 text-sm text-ink">
              <input
                type="checkbox"
                checked={isBreaking}
                onChange={(e) => setIsBreaking(e.target.checked)}
                className="h-4 w-4 rounded border-border-strong accent-primary"
              />
              <span>Tampilkan di Ticker Warta Terkini</span>
            </label>
          </div>

          {/* Gambar Sampul */}
          <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-card">
            <h2 className="text-sm font-bold text-ink">Foto Sampul</h2>

            <div className="space-y-1.5">
              <label htmlFor="art-cover" className="block text-xs font-semibold text-ink">
                URL Gambar Sampul
              </label>
              <Input
                id="art-cover"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="/images/hero-al-azhar.jpg"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_COVERS.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  onClick={() => setCoverImageUrl(sample.url)}
                  className="rounded-md border border-border bg-surface-muted px-2 py-1 text-[11px] font-medium text-ink hover:border-primary/40"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {coverImageUrl && (
              <div className="overflow-hidden rounded-xl border border-border bg-surface-muted aspect-[16/9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverImageUrl}
                  alt="Preview sampul"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="art-caption" className="block text-xs font-semibold text-ink">
                Keterangan Foto (Caption)
              </label>
              <Input
                id="art-caption"
                value={coverCaption}
                onChange={(e) => setCoverCaption(e.target.value)}
                placeholder="Dokumentasi Musi Jurnal..."
              />
            </div>
          </div>
        </div>
      </div>
      <SocialCardModal
        open={socialCardOpen}
        onClose={() => setSocialCardOpen(false)}
        prefill={{
          title: title || "Judul Artikel Musi Jurnal",
          quote:
            content.match(/^>\s*(.+)$/m)?.[1]?.replace(/^["“]|["”]$/g, "").trim() ||
            excerpt ||
            title ||
            "Tulis kutipan terbaik dari artikel ini...",
          author: (isAdmin ? authorDisplayName : actor.full_name) || actor.full_name,
          rubricLabel: getRubricLabel(rubric),
          slug: slug || slugify(title),
        }}
      />
    </form>
  );
}
