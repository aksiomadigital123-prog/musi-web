import { CommentsModerator } from "@/components/admin/CommentsModerator";
import { getAllCommentsAdmin } from "@/lib/data/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Moderasi Komentar Pembaca",
};

export default async function AdminCommentsPage() {
  const comments = await getAllCommentsAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Moderasi Komentar Pembaca
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Setujui komentar warga sebelum tampil pada halaman artikel publik, atau
          hapus komentar yang melanggar etika diskusi.
        </p>
      </div>

      <CommentsModerator initialComments={comments} />
    </div>
  );
}
