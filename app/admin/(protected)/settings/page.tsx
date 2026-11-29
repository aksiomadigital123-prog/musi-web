import { MediaSettingsManager } from "@/components/admin/MediaSettingsManager";
import { getBanners, getSiteSettings } from "@/lib/data/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pengaturan Popup, Banner, & Media Sosial",
};

export default async function AdminSettingsPage() {
  const [settings, banners] = await Promise.all([
    getSiteSettings(),
    getBanners(false),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Pengaturan Popup Infografis, Banner, &amp; Medsos
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Kelola Popup Infografis Beranda (sakelar ON/OFF, unggah poster, &amp;
          Live Preview), slot banner portal, tautan Musi Archive, serta sematan
          Instagram dan TikTok.
        </p>
      </div>

      <MediaSettingsManager
        initialSettings={settings}
        initialBanners={banners}
      />
    </div>
  );
}
