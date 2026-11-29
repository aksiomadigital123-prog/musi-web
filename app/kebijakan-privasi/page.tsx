import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi pengelolaan data pembaca, penulis, pengirim tulisan, dan pelapor aduan di Musi Jurnal KEMASS Mesir.",
};

export default function KebijakanPrivasiPage() {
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
          Kebijakan Privasi Musi Jurnal
        </h1>
        <p className="text-sm text-ink-muted">
          Terakhir diperbarui: 10 November 2026 — Divisi Jurnalistik KEMASS
          Mesir
        </p>
      </header>

      <div className="space-y-6 text-sm leading-relaxed text-ink/90 sm:text-base">
        <section className="space-y-2">
          <h2 className="text-xl font-bold text-ink">
            1. Data yang Kami Kumpulkan
          </h2>
          <p>
            Musi Jurnal hanya mengumpulkan informasi yang Anda berikan secara
            sukarela melalui fitur interaktif: nama dan tag afiliasi pada kolom
            komentar, nama serta nomor WhatsApp pada formulir Kirim Tulisan, dan
            rincian laporan pada formulir Pengaduan Masalah.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-ink">
            2. Perlindungan Identitas pada Pengaduan Anonim
          </h2>
          <p>
            Apabila Anda mengaktifkan sakelar Lapor Anonim di halaman Pengaduan
            Masalah, sistem menonaktifkan dan mengosongkan data nama maupun
            kontak pelapor sebelum masuk ke basis data. Berkas bukti pada
            bucket privat hanya dapat dibuka oleh Super Admin yang berwenang
            melakukan advokasi.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-ink">
            3. Penggunaan Cookies dan Preferensi Tema
          </h2>
          <p>
            Kami menyimpan preferensi tema tampilan (terang atau gelap) di
            peramban Anda serta menggunakan cookie sesi autentikasi khusus bagi
            anggota redaksi yang masuk ke Dashboard CMS.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-ink">
            4. Permintaan Penghapusan Data
          </h2>
          <p>
            Anda dapat mengajukan koreksi atau penghapusan data pribadi maupun
            lampiran tulisan yang pernah dikirimkan dengan menghubungi redaksi
            melalui alamat email resmi yang tercantum pada bagian footer.
          </p>
        </section>
      </div>
    </div>
  );
}
