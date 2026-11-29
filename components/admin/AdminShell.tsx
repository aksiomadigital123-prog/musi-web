"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ExternalLink,
  FilePlus2,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types/database.types";

interface AdminShellProps {
  actor: Profile;
  isDemoMode: boolean;
  children: React.ReactNode;
}

export function AdminShell({ actor, isDemoMode, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  const isAdmin = actor.role === "admin";

  const navItems = [
    { href: "/admin", label: "Ringkasan", icon: LayoutDashboard, exact: true },
    { href: "/admin/articles", label: "Kelola Artikel", icon: FileText },
    {
      href: "/admin/submissions",
      label: "Kurasi Submisi",
      icon: Inbox,
    },
    {
      href: "/admin/comments",
      label: "Moderasi Komentar",
      icon: MessageSquare,
    },
    {
      href: "/admin/settings",
      label: "Popup, Banner & Medsos",
      icon: Settings,
    },
    ...(isAdmin
      ? [
          {
            href: "/admin/complaints",
            label: "Pengaduan Warga",
            icon: AlertTriangle,
          },
          {
            href: "/admin/users",
            label: "Akun Redaksi",
            icon: Users,
          },
        ]
      : []),
  ];

  const handleLogout = async () => {
    if (isDemoMode) {
      await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
    } else {
      const supabase = createClient();
      if (supabase) await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  };

  const handleDemoSwitch = async (targetRole: "staff" | "admin") => {
    setSwitching(true);
    try {
      await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: targetRole }),
      });
      if (targetRole === "staff" && pathname.startsWith("/admin/complaints")) {
        router.push("/admin");
      } else {
        router.refresh();
      }
    } finally {
      setSwitching(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-border px-4 py-4">
          <Link href="/admin" className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-icon.svg"
              alt="Musi Jurnal CMS"
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 object-contain"
            />
            <Image
              src="/logo-footer.png"
              alt="Musi Jurnal CMS"
              width={160}
              height={44}
              className="h-8 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-md p-1 text-ink-muted hover:text-ink lg:hidden"
            aria-label="Tutup panel samping"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="space-y-1 px-3" aria-label="Menu Dashboard CMS">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-ink hover:bg-surface-muted"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-3">
          <Link
            href="/admin/articles/new"
            className="flex items-center justify-center gap-2 rounded-xl border border-primary/35 bg-primary-soft px-3.5 py-2.5 text-sm font-semibold text-primary transition-colors duration-150 hover:bg-primary hover:text-primary-foreground"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Tulis Artikel Baru</span>
          </Link>
        </div>
      </div>

      <div className="space-y-3 border-t border-border p-4">
        <div className="rounded-xl border border-border bg-surface-muted/60 p-3">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold text-ink">
              {actor.full_name}
            </span>
            <Badge variant={isAdmin ? "primary" : "neutral"}>
              {isAdmin ? "Super Admin" : "Staf"}
            </Badge>
          </div>
          <p className="truncate text-xs text-ink-muted">{actor.email}</p>

          {isDemoMode && (
            <div className="mt-3 space-y-1.5 border-t border-border pt-2.5">
              <p className="text-[11px] font-semibold text-ink-muted">
                Uji RBAC (Mode Demo):
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={switching || actor.role === "staff"}
                  onClick={() => handleDemoSwitch("staff")}
                  className={cn(
                    "rounded-md border px-2 py-1 text-xs font-medium",
                    actor.role === "staff"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-ink hover:bg-surface-muted"
                  )}
                >
                  Staf
                </button>
                <button
                  type="button"
                  disabled={switching || actor.role === "admin"}
                  onClick={() => handleDemoSwitch("admin")}
                  className={cn(
                    "rounded-md border px-2 py-1 text-xs font-medium",
                    actor.role === "admin"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-ink hover:bg-surface-muted"
                  )}
                >
                  Admin
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-card px-3 py-2 text-sm font-medium text-ink hover:bg-surface-muted"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar Redaksi</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[270px_minmax(0,1fr)] print:block print:bg-white">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-border bg-card lg:sticky lg:top-0 lg:block lg:h-screen print:hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/60 backdrop-blur-sm lg:hidden print:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-72 border-r border-border bg-card shadow-float"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-canvas/95 px-4 backdrop-blur-md sm:px-6 print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka navigasi redaksi"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-ink-muted sm:text-sm">
              <Shield className="h-4 w-4 text-primary" />
              <span>
                Peran aktif:{" "}
                <strong className="text-ink">
                  {isAdmin ? "Super Admin" : "Staf Redaksi"}
                </strong>
              </span>
              {isDemoMode && (
                <Badge variant="accent" className="hidden sm:inline-flex">
                  Mode Preview Demo
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-ink hover:bg-surface-muted sm:text-sm"
            >
              <span>Lihat Portal</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0">{children}</main>
      </div>
    </div>
  );
}
