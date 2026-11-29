import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-primary text-primary-foreground hover:opacity-90 border border-transparent shadow-sm",
      secondary:
        "bg-surface-muted text-ink hover:bg-border border border-border",
      outline:
        "bg-transparent text-ink border border-border-strong hover:bg-surface-muted",
      ghost:
        "bg-transparent text-ink hover:bg-surface-muted border border-transparent",
      danger:
        "bg-red-700 text-white hover:bg-red-800 border border-transparent dark:bg-red-600 dark:hover:bg-red-700",
    };

    const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-3.5 text-sm",
      md: "h-11 px-5 text-sm",
      lg: "h-12 px-6 text-base",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-[background-color,border-color,color,opacity,transform] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
