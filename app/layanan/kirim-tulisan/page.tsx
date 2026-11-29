import Link from "next/link";
import { ArrowLeft, BookOpen, Check } from "lucide-react";
import { SubmissionForm } from "@/components/forms/SubmissionForm";
import { Mascot } from "@/components/ui/Mascot";

export const metadata = {
  title: "Kirim Tulisan Warga",
  description:
    "Kirimkan naskah opini, esai turots, feature, atau laporan berita warga KEMASS Mesir ke meja kurasi Musi Jurnal.",
};

export default function KirimTulisanPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:flex-row sm:items-center sm:p-6">
            <Mascot
              expression="focused-writer"
              size="lg"
              interactive
              alt="Maskot Musi Jurnal siap menerima naskah tulisan warga"
              className="mx-auto sm:mx-0"
            />
            <div className="space-y-2 text-center sm:text-left">
              <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Kirim Tulisan ke Musi Jurnal
              </h1>
              <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
                Wadah partisipasi literasi bagi seluruh warga KEMASS Mesir. Setiap
                naskah yang masuk akan ditelaah terlebih dahulu oleh meja kurasi
                redaksi sebelum diterbitkan.
              </p>
            </div>
          </div>

          <SubmissionForm />
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="mb-3 flex items-center gap-2 font-semibold text-ink">
              <BookOpen className="h-4 w-4 text-primary" />
              <span>Ketentuan Naskah</span>
            </div>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  Karya asli, belum pernah dimuat di media publik lain, dan
                  bebas dari plagiarisme.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  Panjang tulisan ideal 600 hingga 1.800 kata dalam bahasa
                  Indonesia baku yang komunikatif.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  Kutipan Arab klasik turots harap menyertakan rujukan kitab
                  atau pengarang secara jelas.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  Format berkas pendukung yang diterima adalah .docx atau .pdf
                  (maksimal 10 MB).
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
