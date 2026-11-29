import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Syarat dan ketentuan penggunaan portal berita, pengiriman naskah, komentar pembaca, dan layanan warga Musi Jurnal KEMASS Mesir.",
};

export default function SyaratKetentuanPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>

      <header className="mb-8 space-y-2 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Syarat & Ketentuan Penggunaan
        </h1>
        <p className="text-sm text-ink-muted">
          Berlaku untuk seluruh pembaca, kontributor naskah, dan pengguna
          layanan portal Musi Jurnal.
        </p>
      </header>

      <div className="space-y-6 text-sm leading-relaxed text-ink/90 sm:text-base">
        <section className="space-y-2">
          <h2 className="text-xl font-bold text-ink">
            1. Pedoman Publikasi & Hak Cipta
          </h2>
          <p>
            Seluruh karya jurnalistik, liputan foto, esai opini, dan panduan
            direktori di Musi Jurnal diterbitkan oleh Divisi Jurnalistik KEMASS
            Mesir. Pengutipan sebagian isi tulisan untuk kepentingan akademik
            diperbolehkan dengan mencantumkan sumber Musi Jurnal serta nama
            penulis asli.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-ink">
            2. Kurasi Naskah Warga
          </h2>
          <p>
            Pengiriman naskah melalui halaman Kirim Tulisan berarti penulis
            memberikan izin kepada tim redaksi Musi Jurnal untuk menyunting
            ejaan, struktur paragraf, dan judul tanpa mengubah substansi pesan,
            serta mencantumkan nama penulis secara utuh.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-ink">
            3. Etika Kolom Komentar
          </h2>
          <p>
            Pembaca wajib menyampaikan tanggapan secara santun, objektif, dan
            bebas dari ujaran kebencian, fitnah, atau promosi komersial tanpa
            izin. Redaksi berhak menyetujui, menolak, atau menghapus komentar
            yang melanggar kode etik komunitas Masisir.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-ink">
            4. Tanggung Jawab Layanan Pengaduan
          </h2>
          <p>
            Laporan yang masuk ke kanal Pengaduan Masalah wajib berdasarkan
            fakta dan itikad baik guna penyelesaian masalah warga Sumatera
            Selatan di Mesir. Penyalahgunaan kanal untuk laporan palsu dapat
            dihentikan oleh Super Admin.
          </p>
        </section>
      </div>
    </div>
  );
}
