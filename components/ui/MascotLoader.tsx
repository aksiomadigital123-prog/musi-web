"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import type { LottieHandle } from "lottie-react";
import type { MascotExpression, MascotSize } from "@/components/ui/Mascot";
import animationData from "@/public/lottie/loading-mascot.json";
import { cn } from "@/lib/utils";

// Dynamic import dengan ssr: false untuk memuat player lottie-react tanpa risiko hydration mismatch
const LottiePlayer = dynamic(
  () => import("lottie-react").then((mod) => mod.Lottie),
  {
    ssr: false,
    loading: () => null,
  }
);

function resolveLoaderPx(size?: MascotSize, compact?: boolean): number {
  if (typeof size === "number") return size;
  if (size === "sm") return 52;
  if (size === "md") return 144;
  if (size === "lg") return 180;
  if (size === "xl") return 220;
  return compact ? 52 : 180;
}

export interface MascotLoaderProps {
  /**
   * Tipe ekspresi maskot (dipertahankan untuk kompatibilitas tipe lama)
   */
  expression?: MascotExpression;
  /**
   * Teks pesan loading
   */
  text?: string;
  /**
   * Ukuran loader ("sm" | "md" | "lg" | "xl" atau nilai piksel angka)
   */
  size?: MascotSize;
  /**
   * Mode tata letak kompak (horizontal sebaris)
   */
  compact?: boolean;
  /**
   * Kelas CSS tambahan pada kontainer luar
   */
  className?: string;
  /**
   * Apakah animasi berputar secara berulang (default: true)
   */
  loop?: boolean;
  /**
   * Apakah animasi diputar secara otomatis (default: true)
   */
  autoplay?: boolean;
  /**
   * Sumber JSON animasi Lottie (default: static embedded animationData)
   */
  src?: string | object;
}

export function MascotLoader(props: MascotLoaderProps) {
  const {
    text = "Menyiapkan kabar Masisir...",
    size,
    compact = false,
    className,
    loop = true,
    autoplay = true,
    src = animationData,
  } = props;

  const lottieRef = useRef<LottieHandle>(null);
  const px = resolveLoaderPx(size, compact);

  useEffect(() => {
    // Paksa pemutaran animasi seketika saat komponen terpasang di DOM
    lottieRef.current?.play();
    const timer = setTimeout(() => {
      lottieRef.current?.play();
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-center justify-center",
        compact
          ? "flex-row gap-3.5 py-1.5 text-left"
          : "flex-col gap-3.5 py-6 sm:py-8 text-center",
        className
      )}
    >
      <div
        style={{ width: px, height: px }}
        className="lottie-container relative flex shrink-0 items-center justify-center overflow-visible"
      >
        <LottiePlayer
          lottieRef={lottieRef}
          src={src}
          renderer="svg"
          rendererSettings={{
            preserveAspectRatio: "xMidYMid meet",
          }}
          assetsPath="/lottie/images/"
          loop={loop}
          autoplay={autoplay}
          subscriptions={{
            ready: () => {
              lottieRef.current?.play();
            },
          }}
          className="lottie-container h-full w-full object-contain"
        />
      </div>

      {text && (
        <div className={cn("space-y-0.5", compact ? "min-w-0" : "max-w-xs")}>
          <p className="text-sm font-semibold text-ink">{text}</p>
          {!compact && (
            <p className="text-xs text-ink-muted">
              Mohon tunggu sejenak, redaksi sedang memuat data terbaru.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
