import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "primary" | "accent" | "neutral" | "success" | "warning" | "danger";
}

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  const styles: Record<NonNullable<BadgeProps["variant"]>, string> = {
    primary: "bg-primary-soft text-primary border border-primary/25",
    accent:
      "bg-accent-soft text-amber-900 dark:text-amber-300 border border-accent/35",
    neutral: "bg-surface-muted text-ink-muted border border-border",
    success:
      "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25",
    warning:
      "bg-amber-500/12 text-amber-900 dark:text-amber-300 border border-amber-500/30",
    danger:
      "bg-red-500/12 text-red-800 dark:text-red-300 border border-red-500/30",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold leading-none",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
