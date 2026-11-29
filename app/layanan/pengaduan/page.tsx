import Link from "next/link";
import { AlertTriangle, ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { ComplaintForm } from "@/components/forms/ComplaintForm";
import { Mascot } from "@/components/ui/Mascot";

export const metadata = {
  title: "Layanan Pengaduan Masalah Warga",
  description:
    "Sampaikan keluhan akademik, keimigrasian, hunian, kesehatan, atau keamanan warga KEMASS Mesir dengan opsi Lapor Anonim.",
};

export default function PengaduanPage() {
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
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Layanan Pengaduan Masalah Warga
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Saluran resmi bagi warga Sumatera Selatan di Mesir untuk
              melaporkan kendala studi, administrasi izin tinggal, hunian,
              maupun keadaan darurat agar segera ditindaklanjuti.
            </p>
          </div>

          <ComplaintForm />
        </div>

        <aside className="space-y-4">
          {/* Panduan Aduan Darurat dengan Maskot worried-alarm */}
          <div className="rounded-2xl border border-amber-500/40 bg-accent-soft/45 p-5 shadow-card">
            <div className="flex items-start gap-3.5">
              <Mascot
                expression="worried-alarm"
                size="md"
                interactive
                alt="Maskot siaga untuk panduan pengaduan darurat"
              />
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Panduan Aduan Darurat</span>
                </div>
                <p className="text-sm font-bold text-ink">
                  Butuh respons cepat?
                </p>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Pilih tingkat urgensi <strong className="text-ink">Darurat</strong>{" "}
                  untuk kasus medis mendesak, kehilangan paspor/iqamah, atau
                  kendala keamanan hunian agar langsung diprioritaskan tim
                  Advokasi KEMASS.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="mb-3 flex items-center gap-2 font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>Kerahasiaan Terjamin</span>
            </div>
            <p className="text-sm leading-relaxed text-ink-muted">
              Seluruh tiket pengaduan dan lampiran bukti hanya dapat diakses
              oleh Super Admin berwenang di jajaran inti KEMASS Mesir, bukan
              oleh staf artikel biasa maupun publik.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface-muted/70 p-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
              <Lock className="h-4 w-4 text-primary" />
              <span>Cara Kerja Lapor Anonim</span>
            </div>
            <p className="text-xs leading-relaxed text-ink-muted">
              Ketika opsi Lapor Anonim diaktifkan, kolom nama dan kontak
              dikosongkan di server sebelum disimpan ke basis data. Catat
              nomor tiket yang muncul setelah pengiriman berhasil.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
