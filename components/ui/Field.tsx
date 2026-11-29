import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "h-11 w-full rounded-lg border border-border-strong bg-card px-3.5 text-sm text-ink placeholder:text-ink-muted/70 transition-[border-color,background-color] duration-150 focus:border-primary disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-65 read-only:cursor-default read-only:bg-surface-muted",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "w-full rounded-lg border border-border-strong bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-[border-color,background-color] duration-150 focus:border-primary disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-65",
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          "h-11 w-full rounded-lg border border-border-strong bg-card px-3.5 text-sm text-ink transition-[border-color,background-color] duration-150 focus:border-primary disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-65",
          className
        )}
        {...props}
      />
    );
  }
);
Select.displayName = "Select";
