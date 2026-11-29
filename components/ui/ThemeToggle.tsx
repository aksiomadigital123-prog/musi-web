"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  size?: "sm" | "md";
  className?: string;
}

export function ThemeToggle({ size = "md", className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const buttonSizeClass =
    size === "sm" ? "h-7 w-7 rounded-md" : "h-10 w-10 rounded-lg";
  const iconSizeClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Ubah tema tampilan"
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-border bg-card text-ink-muted",
          buttonSizeClass,
          className
        )}
      >
        <Sun className={iconSizeClass} />
      </button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Beralih ke mode terang" : "Beralih ke mode gelap"}
      title={isDark ? "Mode Terang (Cream Paper)" : "Mode Gelap (Charcoal Navy)"}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-border bg-card text-ink transition-[background-color,border-color,color,transform] duration-200 hover:border-border-strong hover:bg-surface-muted active:scale-95",
        buttonSizeClass,
        className
      )}
    >
      <Sun
        aria-hidden="true"
        className={cn(
          "absolute text-accent transition-[transform,opacity] duration-300 ease-out",
          iconSizeClass,
          isDark
            ? "rotate-0 scale-100 opacity-100"
            : "-rotate-90 scale-50 opacity-0"
        )}
      />
      <Moon
        aria-hidden="true"
        className={cn(
          "absolute text-primary transition-[transform,opacity] duration-300 ease-out",
          iconSizeClass,
          isDark
            ? "rotate-90 scale-50 opacity-0"
            : "rotate-0 scale-100 opacity-100"
        )}
      />
    </button>
  );
}
