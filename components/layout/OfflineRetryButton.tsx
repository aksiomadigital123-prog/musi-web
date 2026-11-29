"use client";

import { RefreshCw } from "lucide-react";

export function OfflineRetryButton() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="inline-flex h-11 items-center gap-2 rounded-xl border border-border-strong bg-surface-muted px-4 text-sm font-semibold text-ink transition-colors hover:bg-border"
    >
      <RefreshCw className="h-4 w-4" />
      <span>Coba Muat Ulang</span>
    </button>
  );
}
