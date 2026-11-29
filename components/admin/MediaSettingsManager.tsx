"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Eye,
  Film,
  ImageOff,
  ImagePlus,
  LayoutGrid,
  Megaphone,
  PlayCircle,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { Mascot } from "@/components/ui/Mascot";
import { MascotLoader } from "@/components/ui/MascotLoader";
import {
  POPUP_DISMISS_STORAGE_KEY,
  resolveSafePopupTargetUrl,
} from "@/components/widgets/InfographicPopup";
import { cn, parseSocialEmbed } from "@/lib/utils";
import type {
  Banner,
  BannerSlot,
  SiteSettingsMap,
} from "@/types/database.types";

interface MediaSettingsManagerProps {
  initialSettings: SiteSettingsMap;
  initialBanners: Banner[];
}

type SettingsTab = "all" | "popup" | "social" | "banners";

interface ToastState {
  id: number;
  type: "success" | "error";
  message: string;
}

const MAX_POSTER_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_IMAGE_EXT = /\.(jpg|jpeg|png|webp)$/i;

const SLOT_LABELS: Record<BannerSlot, string> = {
  hero_bottom: "Hero Bottom (Slot 1 Beranda)",
  article_mid: "In-Feed Artikel (Slot 2 Tengah Artikel)",
  info_top: "Info Top (Slot Atas Direktori Musi Info)",
};

export function MediaSettingsManager({
  initialSettings,
  initialBanners,
}: MediaSettingsManagerProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("all");
  const [settings, setSettings] = useState<SiteSettingsMap>(initialSettings);
  const [savedSettingsSnapshot, setSavedSettingsSnapshot] =
    useState<SiteSettingsMap>(initialSettings);
  const [banners, setBanners] = useState<Banner[]>(initialBanners);

  const [savingPopup, setSavingPopup] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingBanner, setSavingBanner] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  // State khusus uploader poster popup infografis
  const [posterDragging, setPosterDragging] = useState(false);
  const [posterUploading, setPosterUploading] = useState(false);
  const [posterUploadError, setPosterUploadError] = useState<string | null>(
    null
  );
  const [previewImgBroken, setPreviewImgBroken] = useState(false);
  const [previewDemoDontShow, setPreviewDemoDontShow] = useState(
    initialSettings.popup_show_once_per_day !== "false"
  );
  const posterInputRef = useRef<HTMLInputElement>(null);

  // State form tambah banner
  const [newSlot, setNewSlot] = useState<BannerSlot>("hero_bottom");
  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newImageUrl, setNewImageUrl] = useState(
    "/images/banner-songket-literasi.jpg"
  );
  const [newTargetUrl, setNewTargetUrl] = useState("/layanan/kirim-tulisan");

  const showToast = useCallback(
    (type: "success" | "error", message: string) => {
      setToast({ id: Date.now(), type, message });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const popupActive = settings.popup_active === "true";
  const popupOncePerDay = settings.popup_show_once_per_day !== "false";
  const popupTitle = settings.popup_title ?? "";
  const popupImageUrl = settings.popup_image_url ?? "";
  const popupTargetUrl = settings.popup_target_url ?? "";
  const safePreviewTarget = resolveSafePopupTargetUrl(popupTargetUrl);

  const popupDirty =
    (settings.popup_active ?? "false") !==
      (savedSettingsSnapshot.popup_active ?? "false") ||
    (settings.popup_title ?? "") !== (savedSettingsSnapshot.popup_title ?? "") ||
    (settings.popup_image_url ?? "") !==
      (savedSettingsSnapshot.popup_image_url ?? "") ||
    (settings.popup_target_url ?? "") !==
      (savedSettingsSnapshot.popup_target_url ?? "") ||
    (settings.popup_show_once_per_day ?? "true") !==
      (savedSettingsSnapshot.popup_show_once_per_day ?? "true");

  const igPreview = parseSocialEmbed(
    settings.instagram_embed_url ?? "",
    "instagram"
  );
  const ttPreview = parseSocialEmbed(
    settings.tiktok_embed_url ?? "",
    "tiktok"
  );

  const handlePosterFileUpload = async (file?: File | null) => {
    if (!file) return;
    setPosterUploadError(null);

    if (
      !ALLOWED_IMAGE_EXT.test(file.name) ||
      (file.type && !ALLOWED_IMAGE_MIME.has(file.type.toLowerCase()))
    ) {
      setPosterUploadError("Format poster harus JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > MAX_POSTER_SIZE_BYTES) {
      setPosterUploadError("Ukuran berkas gambar maksimal 5 MB.");
      return;
    }

    setPosterUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", "banners");
      formData.append("folder", "popup");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as {
        url?: string;
        bucket?: string;
        error?: string;
      };

      if (!res.ok || !payload.url) {
        const msg = payload.error || "Gagal mengunggah poster ke penyimpanan.";
        setPosterUploadError(msg);
        showToast("error", msg);
        return;
      }

      setPreviewImgBroken(false);
      setSettings((prev) => ({
        ...prev,
        popup_image_url: payload.url!,
      }));

      const bucketText =
        payload.bucket && payload.bucket !== "demo"
          ? ` ke bucket "${payload.bucket}"`
          : "";
      showToast(
        "success",
        `Poster infografis berhasil diunggah${bucketText}. Klik "Simpan Popup Infografis" untuk menerapkan.`
      );
    } catch {
      const msg = "Gangguan jaringan saat mengunggah poster.";
      setPosterUploadError(msg);
      showToast("error", msg);
    } finally {
      setPosterUploading(false);
      if (posterInputRef.current) {
        posterInputRef.current.value = "";
      }
    }
  };

  const handleSavePopupSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPopup(true);
    setFeedback(null);

    const popupUpdates = {
      popup_active: popupActive ? "true" : "false",
      popup_title: popupTitle.trim() || "Pengumuman Redaksi Musi Jurnal",
      popup_image_url: popupImageUrl.trim(),
      popup_target_url: popupTargetUrl.trim(),
      popup_show_once_per_day: popupOncePerDay ? "true" : "false",
    };

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "settings", settings: popupUpdates }),
      });

      const payload = (await res.json()) as {
        settings?: SiteSettingsMap;
        error?: string;
      };

      if (!res.ok) {
        const msg = payload.error || "Gagal menyimpan pengaturan popup.";
        showToast("error", msg);
        return;
      }

      const normalizedReturned = {
        popup_active: payload.settings?.popup_active ?? popupUpdates.popup_active,
        popup_title: payload.settings?.popup_title ?? popupUpdates.popup_title,
        popup_image_url:
          payload.settings?.popup_image_url ?? popupUpdates.popup_image_url,
        popup_target_url:
          payload.settings?.popup_target_url ?? popupUpdates.popup_target_url,
        popup_show_once_per_day:
          payload.settings?.popup_show_once_per_day ??
          popupUpdates.popup_show_once_per_day,
      };

      setSettings((prev) => ({ ...prev, ...normalizedReturned }));
      setSavedSettingsSnapshot((prev) => ({ ...prev, ...normalizedReturned }));
      setFeedback(
        popupActive
          ? "Pengaturan Popup Infografis Beranda disimpan & siap tayang di Beranda."
          : "Pengaturan Popup Infografis Beranda disimpan (status Nonaktif)."
      );
      showToast(
        "success",
        "Pengaturan Popup Infografis Beranda berhasil disimpan ke Supabase."
      );
    } catch {
      showToast("error", "Gagal menghubungi server saat menyimpan popup.");
    } finally {
      setSavingPopup(false);
    }
  };

  const handleResetLocalPopupMemory = () => {
    try {
      window.localStorage.removeItem(POPUP_DISMISS_STORAGE_KEY);
      showToast(
        "success",
        "Memori penutupan harian di browser ini berhasil direset."
      );
    } catch {
      showToast("error", "Tidak dapat mengakses localStorage di browser ini.");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "settings", settings }),
      });
      const payload = (await res.json()) as {
        settings?: SiteSettingsMap;
        error?: string;
      };
      if (res.ok) {
        if (payload.settings) {
          setSettings(payload.settings);
          setSavedSettingsSnapshot(payload.settings);
        }
        const msg =
          "Pengaturan tautan Musi Archive dan embed media sosial tersimpan.";
        setFeedback(msg);
        showToast("success", msg);
      } else {
        showToast("error", payload.error || "Gagal menyimpan tautan medsos.");
      }
    } catch {
      showToast("error", "Gagal menghubungi server saat menyimpan tautan medsos.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleBanner = async (banner: Banner) => {
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "banner",
          banner: { ...banner, is_active: !banner.is_active },
        }),
      });
      const payload = (await res.json()) as { banner?: Banner; error?: string };
      if (res.ok && payload.banner) {
        setBanners((prev) =>
          prev.map((b) => (b.id === banner.id ? payload.banner! : b))
        );
        const msg = `Status banner "${banner.title}" diubah menjadi ${
          !banner.is_active ? "Aktif" : "Nonaktif"
        }.`;
        setFeedback(msg);
        showToast("success", msg);
      } else {
        showToast("error", payload.error || "Gagal mengubah status banner.");
      }
    } catch {
      showToast("error", "Gangguan jaringan saat mengubah status banner.");
    }
  };

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newImageUrl.trim()) return;
    setSavingBanner(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "banner",
          banner: {
            slot: newSlot,
            title: newTitle,
            subtitle: newSubtitle,
            image_url: newImageUrl,
            target_url: newTargetUrl,
            is_active: true,
          },
        }),
      });
      const payload = (await res.json()) as { banner?: Banner; error?: string };
      if (res.ok && payload.banner) {
        setBanners((prev) => [payload.banner!, ...prev]);
        setNewTitle("");
        setNewSubtitle("");
        const msg = "Banner baru berhasil ditambahkan dan diaktifkan.";
        setFeedback(msg);
        showToast("success", msg);
      } else {
        showToast("error", payload.error || "Gagal menambahkan banner baru.");
      }
    } catch {
      showToast("error", "Gangguan jaringan saat menambahkan banner.");
    } finally {
      setSavingBanner(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Notifikasi Toast Sukses / Galat */}
      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={cn(
            "animate-drawer-slide-down fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-float backdrop-blur-md",
            toast.type === "success"
              ? "border-emerald-500/40 bg-emerald-950/90 text-emerald-100 dark:bg-emerald-950/95"
              : "border-red-500/40 bg-red-950/90 text-red-100"
          )}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          )}
          <div className="min-w-0 flex-1 text-xs leading-relaxed sm:text-sm">
            {toast.message}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="rounded-md p-1 opacity-75 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filter Tab Seksi Pengaturan */}
      <div
        role="tablist"
        aria-label="Bagian Pengaturan CMS"
        className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2 shadow-card"
      >
        {(
          [
            { id: "all", label: "Semua Pengaturan", icon: LayoutGrid },
            { id: "popup", label: "Popup Infografis Beranda", icon: Megaphone },
            { id: "social", label: "Medsos & Tautan Eksternal", icon: Film },
            { id: "banners", label: "Banner Dinamis", icon: ImagePlus },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-150 sm:text-sm",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-ink-muted hover:bg-surface-muted hover:text-ink"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.id === "popup" && (
                <span
                  className={cn(
                    "ml-0.5 h-2 w-2 rounded-full",
                    popupActive ? "bg-emerald-400" : "bg-slate-400"
                  )}
                />
              )}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Bagian 1: Manajemen Popup Infografis Beranda + Live Preview */}
      {(activeTab === "all" || activeTab === "popup") && (
        <section
          aria-labelledby="popup-settings-heading"
          className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Megaphone className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="popup-settings-heading"
                    className="text-lg font-bold text-ink"
                  >
                    Popup Infografis Beranda
                  </h2>
                  <Badge variant={popupActive ? "success" : "neutral"}>
                    {popupActive ? "Aktif di Beranda" : "Nonaktif"}
                  </Badge>
                  {popupDirty && (
                    <Badge variant="warning">Belum Disimpan</Badge>
                  )}
                </div>
                <p className="text-xs text-ink-muted">
                  Tampilkan flyer kajian akbar, pembukaan beasiswa, atau pengumuman
                  darurat secara interaktif saat warga membuka Beranda.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetLocalPopupMemory}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
              title="Hapus kunci localStorage musi_popup_dismissed_until di browser ini"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Penutupan Harian (Browser Ini)</span>
            </button>
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            {/* Form Pengaturan Popup */}
            <form onSubmit={handleSavePopupSettings} className="space-y-5">
              {/* Sakelar Aktifkan Popup (ON/OFF Switch Instan) */}
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-muted/60 px-4 py-3.5">
                <div className="space-y-0.5">
                  <span
                    id="switch-popup-label"
                    className="block text-sm font-bold text-ink"
                  >
                    Aktifkan Popup Infografis
                  </span>
                  <span className="block text-xs text-ink-muted">
                    {popupActive
                      ? "ON — Popup muncul di Beranda bila poster sudah terisi."
                      : "OFF — Popup disembunyikan dari pengunjung."}
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={popupActive}
                  aria-labelledby="switch-popup-label"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      popup_active: popupActive ? "false" : "true",
                    }))
                  }
                  className={cn(
                    "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-2",
                    popupActive
                      ? "border-primary bg-primary"
                      : "border-border-strong bg-border"
                  )}
                >
                  <span className="sr-only">
                    {popupActive ? "Matikan popup" : "Nyalakan popup"}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200",
                      popupActive ? "translate-x-6" : "translate-x-1"
                    )}
                  />
                </button>
              </div>

              {/* Opsi Frekuensi Sekali Sehari */}
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface-muted/40 px-4 py-3 text-xs sm:text-sm">
                <input
                  type="checkbox"
                  checked={popupOncePerDay}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setPreviewDemoDontShow(checked);
                    setSettings((prev) => ({
                      ...prev,
                      popup_show_once_per_day: checked ? "true" : "false",
                    }));
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong accent-primary"
                />
                <span className="space-y-0.5">
                  <span className="block font-semibold text-ink">
                    Tampilkan sekali per hari per pengunjung (24 jam)
                  </span>
                  <span className="block text-xs text-ink-muted">
                    Otomatis mencentang &ldquo;Jangan tampilkan lagi hari ini&rdquo;
                    melalui <code className="text-primary">localStorage</code>{" "}
                    setelah warga menutup popup.
                  </span>
                </span>
              </label>

              {/* Input Judul Pengumuman */}
              <div className="space-y-1.5">
                <label
                  htmlFor="popup-title"
                  className="block text-xs font-semibold text-ink"
                >
                  Judul Pengumuman / Infografis
                </label>
                <Input
                  id="popup-title"
                  value={popupTitle}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      popup_title: e.target.value,
                    }))
                  }
                  placeholder="Misal: Kajian Akbar KEMASS Mesir atau Pendaftaran Beasiswa"
                />
              </div>

              {/* Input Link Tujuan */}
              <div className="space-y-1.5">
                <label
                  htmlFor="popup-target-url"
                  className="block text-xs font-semibold text-ink"
                >
                  Link Tujuan Saat Flyer / Tombol Diklik (Opsional)
                </label>
                <Input
                  id="popup-target-url"
                  value={popupTargetUrl}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      popup_target_url: e.target.value,
                    }))
                  }
                  placeholder="/kabar/slug-artikel atau https://forms.gle/..."
                />
                <p className="text-[11px] text-ink-muted">
                  Kosongkan jika flyer hanya bersifat informasi visual tanpa tombol
                  tautan keluar.
                </p>
              </div>

              {/* Dropzone Uploader Poster / Infografis */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="popup-poster-upload"
                    className="block text-xs font-semibold text-ink"
                  >
                    Poster / Flyer Infografis (JPG, PNG, WebP maks 5 MB)
                  </label>
                  {popupImageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setSettings((prev) => ({
                          ...prev,
                          popup_image_url: "",
                        }));
                        setPosterUploadError(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Hapus Gambar</span>
                    </button>
                  )}
                </div>

                <label
                  htmlFor="popup-poster-upload"
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!posterUploading) setPosterDragging(true);
                  }}
                  onDragEnter={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!posterUploading) setPosterDragging(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setPosterDragging(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setPosterDragging(false);
                    if (posterUploading) return;
                    const dropped = e.dataTransfer.files?.[0];
                    void handlePosterFileUpload(dropped);
                  }}
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-[background-color,border-color,box-shadow] duration-200",
                    posterDragging
                      ? "animate-docx-border-pulse border-accent bg-accent-soft/55 ring-2 ring-accent/35"
                      : "border-border-strong bg-surface-muted/50 hover:border-primary/60 hover:bg-surface-muted",
                    posterUploading && "pointer-events-none opacity-80"
                  )}
                >
                  {posterUploading ? (
                    <MascotLoader
                      expression="thinking"
                      size="sm"
                      compact
                      text="Mengunggah flyer ke Supabase Storage..."
                    />
                  ) : (
                    <>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                        <UploadCloud className="h-5 w-5" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-ink sm:text-sm">
                          {posterDragging
                            ? "Lepaskan gambar untuk langsung mengunggah"
                            : "Seret flyer ke sini atau klik untuk mengunggah"}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          Mendukung JPG, PNG, atau WebP hingga 5 MB ke bucket{" "}
                          <code>banners</code> / <code>media</code>.
                        </p>
                      </div>
                    </>
                  )}

                  <input
                    ref={posterInputRef}
                    id="popup-poster-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    disabled={posterUploading}
                    onChange={(e) =>
                      void handlePosterFileUpload(e.target.files?.[0])
                    }
                    className="sr-only"
                  />
                </label>

                {posterUploadError && (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{posterUploadError}</span>
                  </p>
                )}

                <div className="space-y-1">
                  <label
                    htmlFor="popup-image-url"
                    className="block text-[11px] font-medium text-ink-muted"
                  >
                    Atau masukkan URL gambar poster secara langsung:
                  </label>
                  <Input
                    id="popup-image-url"
                    value={popupImageUrl}
                    onChange={(e) => {
                      setPreviewImgBroken(false);
                      setSettings((prev) => ({
                        ...prev,
                        popup_image_url: e.target.value,
                      }));
                    }}
                    placeholder="https://...supabase.co/storage/v1/object/public/... atau /images/..."
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  type="submit"
                  disabled={savingPopup || posterUploading}
                  className="w-full sm:w-auto"
                >
                  <Save className="h-4 w-4" />
                  <span>
                    {savingPopup
                      ? "Menyimpan Pengaturan..."
                      : "Simpan Popup Infografis"}
                  </span>
                </Button>
              </div>
            </form>

            {/* Live Preview Interaktif Simulasi Mini Popup */}
            <div className="flex flex-col space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                  <Eye className="h-4 w-4 text-primary" />
                  <span>Live Preview Interaktif</span>
                </div>
                <Badge variant="accent">Simulasi Tampilan Beranda</Badge>
              </div>

              <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl border border-border-strong bg-slate-900/85 p-4 sm:p-5">
                {!popupActive && (
                  <div className="mb-3 rounded-full border border-amber-400/40 bg-amber-950/75 px-3 py-1 text-[11px] font-medium text-amber-200">
                    Pratinjau Saat Ini Nonaktif — Aktifkan sakelar untuk menayangkan
                  </div>
                )}

                {/* Simulasi Modal Mini */}
                <div
                  className={cn(
                    "flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-border-strong bg-card shadow-float transition-opacity duration-200",
                    !popupActive && "opacity-75"
                  )}
                >
                  <div className="flex items-start justify-between gap-2.5 border-b border-border px-3.5 py-2.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="shrink-0 rounded-lg border border-border bg-primary-soft/60 p-0.5">
                        <Mascot expression="happy-waving" size={30} alt="" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:text-amber-300">
                          <Mascot
                            expression="curious-reader"
                            size={24}
                            alt=""
                            className="-my-1.5 scale-75"
                          />
                          <Sparkles className="h-2.5 w-2.5" />
                          <span>Infografis &amp; Warta Utama</span>
                        </span>
                        <h3 className="line-clamp-2 text-xs font-bold leading-snug text-ink sm:text-sm">
                          {popupTitle.trim() ||
                            "Pengumuman Redaksi Musi Jurnal"}
                        </h3>
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-muted text-ink-muted"
                    >
                      <X className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="flex min-h-[190px] items-center justify-center bg-surface-muted/70 p-3">
                    {popupImageUrl.trim() && !previewImgBroken ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={popupImageUrl.trim()}
                        alt={popupTitle || "Pratinjau flyer popup"}
                        onError={() => setPreviewImgBroken(true)}
                        className="max-h-56 w-auto max-w-full rounded-lg object-contain shadow-sm"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-2 px-4 py-6 text-center text-xs text-ink-muted">
                        <ImageOff className="h-6 w-6 text-primary/65" />
                        <p className="font-semibold text-ink">
                          {previewImgBroken
                            ? "Gambar tidak dapat dimuat"
                            : "Belum ada poster dipilih"}
                        </p>
                        <p className="text-[11px]">
                          Unggah flyer JPG/PNG/WebP melalui dropzone di samping
                          atau masukkan URL gambar.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-muted/85 px-3.5 py-2.5 text-[11px]">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-ink-muted">
                      <input
                        type="checkbox"
                        checked={previewDemoDontShow}
                        onChange={(e) => setPreviewDemoDontShow(e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-primary"
                      />
                      <span>Jangan tampilkan lagi hari ini</span>
                    </label>

                    <div className="flex items-center gap-1.5">
                      <span className="rounded-md border border-border bg-card px-2 py-1 font-semibold text-ink">
                        Tutup
                      </span>
                      {safePreviewTarget && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 font-semibold text-primary-foreground">
                          <span>Lihat Selengkapnya</span>
                          {safePreviewTarget.startsWith("http") ? (
                            <ExternalLink className="h-3 w-3" />
                          ) : (
                            <ArrowRight className="h-3 w-3" />
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Bagian 2: Pengaturan Media Sosial & Tautan Eksternal + Live Preview */}
      {(activeTab === "all" || activeTab === "social") && (
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <form
            onSubmit={handleSaveSettings}
            className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-ink">
                Tautan Media Sosial &amp; Eksternal
              </h2>
              <p className="text-xs text-ink-muted">
                Tempel URL post/reel Instagram atau video TikTok spesifik untuk
                menampilkan player langsung di beranda.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="set-ig"
                className="block text-xs font-semibold text-ink"
              >
                URL Embed Instagram Reels / Post
              </label>
              <Input
                id="set-ig"
                value={settings.instagram_embed_url ?? ""}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    instagram_embed_url: e.target.value,
                  }))
                }
                placeholder="https://www.instagram.com/reel/CODE/ atau profil"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="set-tt"
                className="block text-xs font-semibold text-ink"
              >
                URL Embed TikTok Video / Profil
              </label>
              <Input
                id="set-tt"
                value={settings.tiktok_embed_url ?? ""}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    tiktok_embed_url: e.target.value,
                  }))
                }
                placeholder="https://www.tiktok.com/@musijurnal/video/123456"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="set-archive"
                className="block text-xs font-semibold text-ink"
              >
                URL Musi Archive (`musi_archive_url`)
              </label>
              <Input
                id="set-archive"
                value={settings.musi_archive_url ?? ""}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    musi_archive_url: e.target.value,
                  }))
                }
                placeholder="https://archive.kemassmesir.org"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="set-email"
                  className="block text-xs font-semibold text-ink"
                >
                  Email Redaksi
                </label>
                <Input
                  id="set-email"
                  value={settings.editorial_email ?? ""}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      editorial_email: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="set-wa"
                  className="block text-xs font-semibold text-ink"
                >
                  Hotline WhatsApp
                </label>
                <Input
                  id="set-wa"
                  value={settings.whatsapp_hotline ?? ""}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      whatsapp_hotline: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <Button type="submit" disabled={savingSettings}>
              <Save className="h-4 w-4" />
              <span>
                {savingSettings ? "Menyimpan..." : "Simpan Tautan & Embed"}
              </span>
            </Button>
          </form>

          {/* Live Preview Panel */}
          <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">
                Live Preview Sematan Medsos
              </h2>
              <Badge variant="accent">Pratinjau Real-Time</Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 rounded-xl border border-border bg-surface-muted/60 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <Film className="h-3.5 w-3.5 text-primary" />
                    Instagram
                  </span>
                  <Badge variant={igPreview.embedUrl ? "success" : "neutral"}>
                    {igPreview.kind === "post"
                      ? "Embed Player"
                      : "Kartu Profil"}
                  </Badge>
                </div>
                {igPreview.embedUrl ? (
                  <iframe
                    src={igPreview.embedUrl}
                    title="Preview Instagram"
                    className="h-64 w-full rounded-lg border border-border bg-card"
                  />
                ) : (
                  <div className="flex h-44 flex-col justify-between rounded-lg border border-border bg-card p-3 text-xs text-ink-muted">
                    <p>
                      Mode kartu profil aktif untuk{" "}
                      <strong className="text-ink">
                        {igPreview.handleOrCode}
                      </strong>
                      . Tempel URL `/p/...` atau `/reel/...` untuk preview
                      iframe.
                    </p>
                    <a
                      href={igPreview.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-primary"
                    >
                      <span>Cek URL</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>

              <div className="space-y-2 rounded-xl border border-border bg-surface-muted/60 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <PlayCircle className="h-3.5 w-3.5 text-primary" />
                    TikTok
                  </span>
                  <Badge variant={ttPreview.embedUrl ? "success" : "neutral"}>
                    {ttPreview.kind === "post"
                      ? "Embed Video"
                      : "Kartu Profil"}
                  </Badge>
                </div>
                {ttPreview.embedUrl ? (
                  <iframe
                    src={ttPreview.embedUrl}
                    title="Preview TikTok"
                    className="h-64 w-full rounded-lg border border-border bg-card"
                  />
                ) : (
                  <div className="flex h-44 flex-col justify-between rounded-lg border border-border bg-card p-3 text-xs text-ink-muted">
                    <p>
                      Mode kartu profil aktif untuk{" "}
                      <strong className="text-ink">
                        {ttPreview.handleOrCode}
                      </strong>
                      . Tempel URL `/video/ID` untuk preview video player.
                    </p>
                    <a
                      href={ttPreview.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-primary"
                    >
                      <span>Cek URL</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Bagian 3: Banner Dinamis */}
      {(activeTab === "all" || activeTab === "banners") && (
        <section className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <form
            onSubmit={handleAddBanner}
            className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card"
          >
            <div className="flex items-center gap-2">
              <ImagePlus className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-ink">Tambah Banner Baru</h2>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ban-slot"
                className="block text-xs font-semibold text-ink"
              >
                Lokasi Slot Banner
              </label>
              <Select
                id="ban-slot"
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value as BannerSlot)}
              >
                <option value="hero_bottom">Hero Bottom (Beranda)</option>
                <option value="article_mid">
                  In-Feed Artikel (Tengah Artikel)
                </option>
                <option value="info_top">Info Top (Atas Musi Info)</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ban-title"
                className="block text-xs font-semibold text-ink"
              >
                Judul Banner
              </label>
              <Input
                id="ban-title"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Contoh: Pendaftaran Lomba Esai KEMASS"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ban-sub"
                className="block text-xs font-semibold text-ink"
              >
                Keterangan Singkat
              </label>
              <Input
                id="ban-sub"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Ringkasan ajakan atau informasi..."
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ban-img"
                className="block text-xs font-semibold text-ink"
              >
                URL Gambar Banner
              </label>
              <Input
                id="ban-img"
                required
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ban-url"
                className="block text-xs font-semibold text-ink"
              >
                Tautan Tujuan
              </label>
              <Input
                id="ban-url"
                required
                value={newTargetUrl}
                onChange={(e) => setNewTargetUrl(e.target.value)}
                placeholder="/layanan/kirim-tulisan atau https://..."
              />
            </div>

            <Button type="submit" disabled={savingBanner} className="w-full">
              {savingBanner ? "Menambahkan..." : "Tambahkan Banner"}
            </Button>
          </form>

          <div className="space-y-4">
            <h2 className="text-lg font-bold text-ink">
              Daftar Banner Terpasang ({banners.length})
            </h2>
            <div className="space-y-3">
              {banners.map((b) => (
                <article
                  key={b.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-card sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={b.image_url}
                        alt={b.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="primary">{SLOT_LABELS[b.slot]}</Badge>
                        <Badge variant={b.is_active ? "success" : "neutral"}>
                          {b.is_active ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </div>
                      <h3 className="truncate text-sm font-bold text-ink">
                        {b.title}
                      </h3>
                      <p className="truncate text-xs text-ink-muted">
                        Tujuan: {b.target_url}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant={b.is_active ? "outline" : "primary"}
                    onClick={() => handleToggleBanner(b)}
                  >
                    {b.is_active ? "Nonaktifkan" : "Aktifkan"}
                  </Button>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
