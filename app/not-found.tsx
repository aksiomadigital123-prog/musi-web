import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Mascot } from "@/components/ui/Mascot";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <Mascot
        expression="sad"
        size="xl"
        interactive
        alt="Maskot Musi Jurnal sedih karena halaman tidak ditemukan"
        className="mb-4"
      />
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">
        Galat 404
      </p>
      <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ink">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-ink-muted">
        Waduh, tautan warta atau direktori yang Anda cari mungkin telah
        dipindahkan, berganti alamat, atau belum diterbitkan oleh redaksi.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity duration-150 hover:opacity-90"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Beranda Musi Jurnal</span>
      </Link>
    </div>
  );
}
