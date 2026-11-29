import Link from "next/link";
import { ArrowRight, FileEdit, ShieldAlert } from "lucide-react";
import { NewsTicker } from "@/components/articles/NewsTicker";
import { HeroBento } from "@/components/articles/HeroBento";
import { InfoDirectorySection } from "@/components/articles/InfoDirectorySection";
import { WacanaSection } from "@/components/articles/WacanaSection";
import { BannerSlot } from "@/components/widgets/BannerSlot";
import { InfographicPopup } from "@/components/widgets/InfographicPopup";
import { NotificationPromptCard } from "@/components/ui/NotificationBell";
import { SocialEmbed } from "@/components/widgets/SocialEmbed";
import {
  getActiveBannerResult,
  getPublishedArticles,
  getSiteSettings,
} from "@/lib/data/repository";

export default async function HomePage() {
  const [allArticles, heroBottomResult, settings] = await Promise.all([
    getPublishedArticles(),
    getActiveBannerResult("hero_bottom"),
    getSiteSettings(),
  ]);

  const kabarArticles = allArticles.filter((a) => a.section === "kabar");
  const wacanaArticles = allArticles.filter((a) => a.section === "wacana");
  const infoArticles = allArticles.filter((a) => a.section === "info");

  const breakingItems = allArticles.filter((a) => a.is_breaking);
  const tickerList =
    breakingItems.length > 0 ? breakingItems : allArticles.slice(0, 4);

  const leadStory =
    kabarArticles.find((a) => a.is_featured) ??
    kabarArticles[0] ??
    allArticles[0];

  const secondaryStories = allArticles
    .filter((a) => a.id !== leadStory?.id)
    .slice(0, 3);

  return (
    <div>
      {/* Ticker Warta */}
      <NewsTicker items={tickerList} />

      {/* Hero Bento Grid */}
      {leadStory && (
        <HeroBento lead={leadStory} secondary={secondaryStories} />
      )}

      {/* Slot Banner 1: Hero Bottom */}
      <section
        aria-label="Sorotan redaksi"
        className="mx-auto max-w-container px-4 pb-6 sm:px-6 lg:px-8"
      >
        <BannerSlot
          banner={heroBottomResult.banner}
          slot="hero_bottom"
          errorMessage={heroBottomResult.error}
        />
      </section>

      {/* Ajakan Halus Berlangganan Notifikasi Sholat & Warta Baru */}
      <section className="mx-auto max-w-container px-4 pb-6 sm:px-6 lg:px-8">
        <NotificationPromptCard />
      </section>

      {/* Tab Filter Musi Info */}
      <InfoDirectorySection items={infoArticles} />

      {/* Section Wacana & Opini */}
      <WacanaSection items={wacanaArticles} />

      {/* Layanan Aspirasi Warga Callout */}
      <section className="mx-auto max-w-container px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="space-y-2">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <FileEdit className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-ink">
                Kirim Tulisan ke Meja Redaksi
              </h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                Punya gagasan esai, kajian kitab turots, atau laporan kegiatan
                komunitas? Kirimkan naskah atau dokumen .docx/.pdf Anda untuk
                dikurasi redaksi Musi Jurnal.
              </p>
            </div>
            <div>
              <Link
                href="/layanan/kirim-tulisan"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                <span>Kirim Tulisan Sekarang</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="space-y-2">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-amber-900 dark:text-amber-300">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-ink">
                Kanal Pengaduan Masalah Warga
              </h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                Menghadapi kendala visa iqamah, hunian sakan, akademik Al-Azhar,
                atau situasi darurat? Ajukan laporan resmi bertiket dengan opsi
                perlindungan anonim.
              </p>
            </div>
            <div>
              <Link
                href="/layanan/pengaduan"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-surface-muted px-4 text-sm font-semibold text-ink hover:bg-border"
              >
                <span>Buat Tiket Pengaduan</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Social Embed Widget */}
      <SocialEmbed
        instagramUrl={settings.instagram_embed_url}
        tiktokUrl={settings.tiktok_embed_url}
      />

      {/* Popup Infografis / Pengumuman Interaktif (Hanya aktif di Beranda) */}
      <InfographicPopup
        active={settings.popup_active === "true"}
        title={settings.popup_title ?? ""}
        imageUrl={settings.popup_image_url ?? ""}
        targetUrl={settings.popup_target_url ?? ""}
        showOncePerDay={settings.popup_show_once_per_day !== "false"}
      />
    </div>
  );
}
