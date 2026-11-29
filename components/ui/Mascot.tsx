import Image from "next/image";
import { cn } from "@/lib/utils";

export type MascotExpression =
  | "happy-waving"
  | "confident-winking"
  | "curious-reader"
  | "thinking"
  | "surprised"
  | "sad"
  | "mildly-angry"
  | "worried-alarm"
  | "bored-coffee-break"
  | "sleepy-yawning"
  | "focused-writer"
  | "inspired-idea"
  | "determined-book-carrier"
  | "affectionate-book-hug"
  | "shy-blushing"
  | "laughing"
  | "excited-celebrating"
  | "proud-trophy"
  | "contented-coffee"
  | "delighted-cake";

export type MascotSize = "sm" | "md" | "lg" | "xl" | number;

const SIZE_MAP: Record<"sm" | "md" | "lg" | "xl", number> = {
  sm: 48,
  md: 84,
  lg: 120,
  xl: 164,
};

const EXPRESSION_ALT_MAP: Record<MascotExpression, string> = {
  "happy-waving": "Maskot Musi Jurnal melambai ramah",
  "confident-winking": "Maskot Musi Jurnal berkedip percaya diri",
  "curious-reader": "Maskot Musi Jurnal membaca buku dengan antusias",
  thinking: "Maskot Musi Jurnal sedang berpikir dan menelaah",
  surprised: "Maskot Musi Jurnal terkejut",
  sad: "Maskot Musi Jurnal tampak sedih",
  "mildly-angry": "Maskot Musi Jurnal agak kesal",
  "worried-alarm": "Maskot Musi Jurnal siaga memberi peringatan darurat",
  "bored-coffee-break": "Maskot Musi Jurnal bersantai minum kopi",
  "sleepy-yawning": "Maskot Musi Jurnal mengantuk",
  "focused-writer": "Maskot Musi Jurnal fokus menulis naskah",
  "inspired-idea": "Maskot Musi Jurnal mendapatkan ide cemerlang",
  "determined-book-carrier": "Maskot Musi Jurnal membawa tumpukan buku panduan",
  "affectionate-book-hug": "Maskot Musi Jurnal memeluk buku dengan hangat",
  "shy-blushing": "Maskot Musi Jurnal tersipu berterima kasih",
  laughing: "Maskot Musi Jurnal tertawa gembira",
  "excited-celebrating": "Maskot Musi Jurnal bersorak merayakan keberhasilan",
  "proud-trophy": "Maskot Musi Jurnal memegang piala prestasi",
  "contented-coffee": "Maskot Musi Jurnal menikmati kopi dengan tenang",
  "delighted-cake": "Maskot Musi Jurnal merayakan dengan kue",
};

export interface MascotProps {
  expression: MascotExpression;
  size?: MascotSize;
  className?: string;
  interactive?: boolean;
  alt?: string;
  priority?: boolean;
}

export function resolveMascotPixelSize(size: MascotSize = "md"): number {
  if (typeof size === "number") {
    return Math.max(24, size);
  }
  return SIZE_MAP[size] ?? SIZE_MAP.md;
}

export function Mascot({
  expression,
  size = "md",
  className,
  interactive = false,
  alt,
  priority = false,
}: MascotProps) {
  const pxSize = resolveMascotPixelSize(size);
  const label = alt ?? EXPRESSION_ALT_MAP[expression];

  return (
    <div
      style={{ width: pxSize, height: pxSize }}
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center",
        interactive &&
          "cursor-pointer transition-transform duration-200 hover:-rotate-3 hover:scale-105",
        className
      )}
    >
      <Image
        src={`/mascot/${expression}.svg`}
        alt={label}
        width={pxSize}
        height={pxSize}
        priority={priority}
        className="h-full w-full object-contain drop-shadow-sm"
      />
    </div>
  );
}
