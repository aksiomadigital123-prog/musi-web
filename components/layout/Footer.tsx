"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, Mail, ShieldCheck } from "lucide-react";
import type { SiteSettingsMap } from "@/types/database.types";

interface FooterProps {
  settings: SiteSettingsMap;
}

export function Footer({ settings }: FooterProps) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-border bg-surface-muted/60 text-ink">
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Profil ringkas */}
          <div className="space-y-4 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo-header.png"
                alt="Musi Jurnal - KEMASS Mesir"
                width={180}
                height={110}
                className="h-14 sm:h-16 w-auto object-contain"
              />
            </div>
            <p className="text-sm leading-relaxed text-ink-muted">
              Portal warta, wacana keilmuan turots, direktori informasi Masisir,
              serta kanal aspirasi resmi Keluarga Mahasiswa Sumatera Selatan di
              Kairo, Mesir.
            </p>
          </div>

          {/* Navigasi Rubrik */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Rubrik Utama</h3>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="/kabar?rubrik=news" className="hover:text-primary">
                  Musi News
                </Link>
              </li>
              <li>
                <Link href="/kabar?rubrik=report" className="hover:text-primary">
                  Musi Report
                </Link>
              </li>
              <li>
                <Link
                  href="/wacana?rubrik=feature"
                  className="hover:text-primary"
                >
                  Musi Feature
                </Link>
              </li>
              <li>
                <Link
                  href="/wacana?rubrik=opinion"
                  className="hover:text-primary"
                >
                  Musi Opinion
                </Link>
              </li>
              <li>
                <Link href="/info" className="hover:text-primary">
                  Direktori Musi Info
                </Link>
              </li>
            </ul>
          </div>

          {/* Layanan & Arsip */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Layanan Warga</h3>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <Link
                  href="/layanan/kirim-tulisan"
                  className="hover:text-primary"
                >
                  Kirim Tulisan Warga
                </Link>
              </li>
              <li>
                <Link href="/layanan/pengaduan" className="hover:text-primary">
                  Pengaduan Masalah (Anonim/Resmi)
                </Link>
              </li>
              <li>
                <a
                  href={settings.musi_archive_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-primary"
                >
                  <span>Musi Archive</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <Link href="/bookmark" className="hover:text-primary">
                  Artikel Tersimpan (Baca Offline)
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 hover:text-primary"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Dashboard Redaksi</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Media Sosial & Kontak */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">
              Jejaring & Redaksi
            </h3>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <a
                  href={settings.instagram_embed_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-primary"
                >
                  <span>Instagram @musijurnal</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  href={settings.tiktok_embed_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-primary"
                >
                  <span>TikTok @musijurnal</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.editorial_email}`}
                  className="inline-flex items-center gap-1.5 hover:text-primary"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>{settings.editorial_email}</span>
                </a>
              </li>
              <li className="pt-2 text-xs text-ink-muted">
                Wisma KEMASS Mesir, Hay Asyir, Nasr City, Kairo.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Musi Jurnal — Divisi Jurnalistik KEMASS
            Mesir.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/kebijakan-privasi" className="hover:text-primary">
              Kebijakan Privasi
            </Link>
            <Link href="/syarat-ketentuan" className="hover:text-primary">
              Syarat & Ketentuan
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
