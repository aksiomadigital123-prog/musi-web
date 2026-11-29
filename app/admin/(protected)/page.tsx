import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  Inbox,
  Lock,
  MessageSquare,
  ShieldAlert,
  Unlock,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  getAllArticlesAdmin,
  getAllCommentsAdmin,
  getComplaintsAdmin,
  getCurrentEditorialUser,
  getSubmissionsAdmin,
} from "@/lib/data/repository";
import { formatTanggalSingkat, getRubricLabel } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard Redaksi",
};

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  const actor = await getCurrentEditorialUser();
  if (!actor) redirect("/admin/login");

  const sp = await searchParams;
  const isAdmin = actor.role === "admin";

  const [articles, submissions, comments, complaints] = await Promise.all([
    getAllArticlesAdmin(),
    getSubmissionsAdmin(),
    getAllCommentsAdmin(),
    isAdmin ? getComplaintsAdmin(actor) : Promise.resolve([]),
  ]);

  const publishedCount = articles.filter((a) => a.status === "published").length;
  const draftCount = articles.filter((a) => a.status === "draft").length;
  const pendingSubmissions = submissions.filter(
    (s) => s.status === "pending" || s.status === "reviewing"
  ).length;
  const pendingComments = comments.filter((c) => !c.is_approved).length;
  const openComplaints = complaints.filter(
    (c) => c.status === "open" || c.status === "investigating"
  ).length;
  const emergencyComplaints = complaints.filter(
    (c) => c.urgency === "emergency" && c.status !== "resolved"
  ).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">
            Selamat datang, {actor.full_name}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Ringkasan operasional meja redaksi Musi Jurnal KEMASS Mesir.
          </p>
        </div>

        <Badge variant={isAdmin ? "primary" : "neutral"} className="px-3 py-1.5 text-xs">
          {isAdmin ? (
            <>
              <Unlock className="h-3.5 w-3.5" />
              <span>Super Admin — Override Penulis & Aduan Aktif</span>
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" />
              <span>Staf Redaksi — Penulis Terkunci ke {actor.full_name}</span>
            </>
          )}
        </Badge>
      </div>

      {sp.denied === "role" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-500/35 bg-red-500/10 p-4 text-sm text-red-900 dark:text-red-200"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
          <div>
            <p className="font-bold">Akses Ditolak oleh Kebijakan RBAC</p>
            <p className="mt-0.5 text-xs opacity-90">
              Modul Pengaduan Warga dan Manajemen Akun Redaksi hanya tersedia
              untuk peran Super Admin demi kerahasiaan pelapor dan integritas
              sistem.
            </p>
          </div>
        </div>
      )}

      {/* Ringkasan Statistik */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/admin/articles"
          className="rounded-2xl border border-border bg-card p-5 shadow-card transition-[border-color] duration-150 hover:border-primary/45"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted">
              Artikel Portal
            </span>
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-3 text-3xl font-bold text-ink">{publishedCount}</p>
          <p className="mt-1 text-xs text-ink-muted">
            Terbit, dengan {draftCount} draf redaksi
          </p>
        </Link>

        <Link
          href="/admin/submissions"
          className="rounded-2xl border border-border bg-card p-5 shadow-card transition-[border-color] duration-150 hover:border-primary/45"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted">
              Meja Kurasi Warga
            </span>
            <Inbox className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-3 text-3xl font-bold text-ink">
            {pendingSubmissions}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Menunggu telaah dari {submissions.length} total naskah
          </p>
        </Link>

        <Link
          href="/admin/comments"
          className="rounded-2xl border border-border bg-card p-5 shadow-card transition-[border-color] duration-150 hover:border-primary/45"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted">
              Moderasi Komentar
            </span>
            <MessageSquare className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-3 text-3xl font-bold text-ink">{pendingComments}</p>
          <p className="mt-1 text-xs text-ink-muted">
            Menunggu persetujuan dari {comments.length} komentar
          </p>
        </Link>

        {isAdmin ? (
          <Link
            href="/admin/complaints"
            className="rounded-2xl border border-primary/30 bg-primary-soft/50 p-5 shadow-card transition-[border-color] duration-150 hover:border-primary"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-primary">
                Tiket Pengaduan Aktif
              </span>
              <AlertTriangle className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-3xl font-bold text-ink">{openComplaints}</p>
            <p className="mt-1 text-xs text-ink-muted">
              {emergencyComplaints} laporan urgensi darurat
            </p>
          </Link>
        ) : (
          <div className="rounded-2xl border border-border bg-surface-muted/60 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-muted">
                Hak Atribusi Penulis
              </span>
              <Lock className="h-4 w-4 text-ink-muted" />
            </div>
            <p className="mt-3 text-sm font-bold text-ink">{actor.full_name}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Setiap artikel yang Anda simpan otomatis memakai nama resmi ini.
            </p>
          </div>
        )}
      </div>

      {/* Dua Kolom Aktivitas Terbaru */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Artikel Terbaru</h2>
            <Link
              href="/admin/articles"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>Kelola semua</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {articles.slice(0, 5).map((art) => (
              <div
                key={art.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <Link
                    href={`/admin/articles/${art.id}/edit`}
                    className="block truncate text-sm font-semibold text-ink hover:text-primary"
                  >
                    {art.title}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-ink-muted">
                    <span>{getRubricLabel(art.rubric)}</span>
                    <span>oleh {art.author_display_name}</span>
                    <span>({formatTanggalSingkat(art.updated_at)})</span>
                  </div>
                </div>
                <Badge
                  variant={art.status === "published" ? "success" : "warning"}
                >
                  {art.status === "published" ? "Terbit" : "Draf"}
                </Badge>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">
              Submisi Warga Masuk
            </h2>
            <Link
              href="/admin/submissions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>Buka meja kurasi</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {submissions.slice(0, 5).map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {sub.title}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {sub.sender_name} — {getRubricLabel(sub.target_rubric)}
                  </p>
                </div>
                <Badge
                  variant={
                    sub.status === "accepted"
                      ? "success"
                      : sub.status === "rejected"
                      ? "danger"
                      : "neutral"
                  }
                >
                  {sub.status}
                </Badge>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
