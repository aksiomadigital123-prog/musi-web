import type { Metadata } from "next";
import { BookmarkCollectionView } from "@/components/articles/BookmarkCollectionView";

export const metadata: Metadata = {
  title: "Artikel Tersimpan & Baca Offline",
  description:
    "Kumpulan berita, wacana turots, dan panduan mahasiswa Al-Azhar yang kamu simpan untuk dibaca ulang atau dibaca secara offline.",
};

export default function BookmarkPage() {
  return <BookmarkCollectionView />;
}
