import { NextRequest, NextResponse } from "next/server";
import {
  getBanners,
  getCurrentEditorialUser,
  getSiteSettings,
  saveBanner,
  updateSiteSettings,
} from "@/lib/data/repository";
import type { BannerSlot, SiteSettingsMap } from "@/types/database.types";

export async function GET() {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  const [settings, banners] = await Promise.all([
    getSiteSettings(),
    getBanners(false),
  ]);
  return NextResponse.json({ settings, banners });
}

export async function PUT(request: NextRequest) {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      type: "settings" | "banner";
      settings?: Partial<SiteSettingsMap>;
      banner?: {
        id?: string;
        slot: BannerSlot;
        title: string;
        subtitle?: string | null;
        image_url: string;
        target_url: string;
        is_active: boolean;
      };
    };

    if (body.type === "settings" && body.settings) {
      const updated = await updateSiteSettings(body.settings);
      return NextResponse.json({ settings: updated });
    }

    if (body.type === "banner" && body.banner) {
      if (!body.banner.title || !body.banner.image_url) {
        return NextResponse.json(
          { error: "Judul dan URL gambar banner wajib diisi." },
          { status: 400 }
        );
      }
      const saved = await saveBanner(body.banner);
      return NextResponse.json({ banner: saved });
    }

    return NextResponse.json(
      { error: "Permintaan pembaruan tidak valid." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal menyimpan pengaturan." },
      { status: 500 }
    );
  }
}
