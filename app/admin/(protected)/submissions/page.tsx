import { SubmissionsTable } from "@/components/admin/SubmissionsTable";
import { getSubmissionsAdmin } from "@/lib/data/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meja Kurasi Submisi Warga",
};

export default async function AdminSubmissionsPage() {
  const submissions = await getSubmissionsAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Meja Kurasi Tulisan Warga
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Tinjau naskah masuk dari mahasiswa Sumatera Selatan di Mesir, ubah
          status kurasi, atau konversi langsung menjadi draf artikel redaksi.
        </p>
      </div>

      <SubmissionsTable initialSubmissions={submissions} />
    </div>
  );
}
