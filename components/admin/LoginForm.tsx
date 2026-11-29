"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Lock,
  LogOut,
  Shield,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { createClient } from "@/lib/supabase/client";

interface LoginFormProps {
  supabaseActive: boolean;
  redirectTo: string;
  initialError?: string;
}

function mapInitialErrorMessage(code?: string): string | null {
  if (!code) return null;
  if (code === "unauthorized") {
    return "Akses ditolak (Unauthorized): Akun belum terdaftar pada tabel profil redaksi, query profil gagal, atau status akun belum diaktifkan.";
  }
  if (code === "inactive") {
    return "Akun redaksi Anda berstatus nonaktif atau belum memiliki entri aktif di tabel profil.";
  }
  return "Sesi tidak valid atau akses ditolak. Silakan masuk kembali.";
}

export function LoginForm({
  supabaseActive,
  redirectTo,
  initialError,
}: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [clearingSession, setClearingSession] = useState(false);
  const [demoLoading, setDemoLoading] = useState<"staff" | "admin" | null>(null);
  const [error, setError] = useState<string | null>(() =>
    mapInitialErrorMessage(initialError)
  );

  const safeRedirect =
    redirectTo.startsWith("/admin") && redirectTo !== "/admin/login"
      ? redirectTo
      : "/admin";

  const handleClearStaleSession = async () => {
    setClearingSession(true);
    try {
      const supabase = createClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
      setError(null);
      router.replace("/admin/login");
      router.refresh();
    } catch (err) {
      console.error("[LoginForm][Supabase] Gagal membersihkan sesi auth:", err);
    } finally {
      setClearingSession(false);
    }
  };

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!supabaseActive) {
      setError(
        "Kredensial Supabase pada .env.local belum diisi. Gunakan tombol Mode Preview Demo di bawah untuk menguji RBAC Staf & Super Admin."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        console.error(
          "[LoginForm][Supabase] Gagal inisialisasi browser client saat proses login."
        );
        setError("Klien Supabase tidak tersedia.");
        return;
      }

      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError || !data.user) {
        console.error("[LoginForm][Supabase] Gagal signInWithPassword:", {
          message: signInError?.message,
          status: signInError?.status,
        });
        setError("Email atau kata sandi redaksi tidak valid.");
        return;
      }

      // Pastikan akun memiliki entri aktif di tabel profiles sebelum redirect ke /admin
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, role, is_active")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) {
        console.error("[LoginForm][Supabase] Gagal memeriksa tabel profiles:", {
          userId: data.user.id,
          code: profileError.code,
          message: profileError.message,
        });
        await supabase.auth.signOut();
        setError(
          "Koneksi ke tabel profil redaksi gagal. Periksa apakah skema tabel profiles & RLS Supabase sudah diterapkan."
        );
        router.replace("/admin/login?error=unauthorized");
        return;
      }

      if (!profile || !profile.is_active) {
        console.warn(
          "[LoginForm][Supabase] Akun auth tidak memiliki profil redaksi aktif:",
          { userId: data.user.id, email: data.user.email }
        );
        await supabase.auth.signOut();
        setError(
          "Akses ditolak (Unauthorized): Akun ini belum terdaftar pada tabel profil redaksi atau masih nonaktif."
        );
        router.replace("/admin/login?error=unauthorized");
        return;
      }

      router.push(safeRedirect);
      router.refresh();
    } catch (err) {
      console.error("[LoginForm][Supabase] Exception koneksi autentikasi:", err);
      setError(
        "Terjadi gangguan koneksi ke layanan autentikasi Supabase. Periksa konsol untuk detail."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: "staff" | "admin") => {
    setError(null);
    setDemoLoading(role);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(payload.error || "Gagal masuk ke Mode Preview Demo.");
        return;
      }
      router.push(safeRedirect);
      router.refresh();
    } catch {
      setError("Gagal mengaktifkan sesi preview demo.");
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Portal Publik</span>
        </Link>
        <Badge variant={supabaseActive ? "success" : "accent"}>
          {supabaseActive ? "Supabase Auth Aktif" : "Mode Preview Demo"}
        </Badge>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
        <div className="mb-6 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-icon.svg"
              alt="Musi Jurnal"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 object-contain"
            />
            <Image
              src="/logo-footer.png"
              alt="Musi Jurnal"
              width={160}
              height={44}
              className="h-8 sm:h-9 w-auto object-contain"
              priority
            />
          </div>
          <span className="self-start rounded-lg border border-border bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-ink-muted sm:self-auto">
            Ruang Redaksi CMS
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 space-y-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-800 dark:text-red-300"
          >
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            {supabaseActive &&
              (initialError === "unauthorized" ||
                initialError === "inactive") && (
                <button
                  type="button"
                  disabled={clearingSession}
                  onClick={handleClearStaleSession}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-card px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-muted disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>
                    {clearingSession
                      ? "Membersihkan sesi..."
                      : "Keluar dari sesi sebelumnya"}
                  </span>
                </button>
              )}
          </div>
        )}

        <form onSubmit={handleSupabaseLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-sm font-semibold text-ink"
            >
              Email Redaksi
            </label>
            <Input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="redaksi@musijurnal.org"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-sm font-semibold text-ink"
            >
              Kata Sandi
            </label>
            <Input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            <Lock className="h-4 w-4" />
            <span>{loading ? "Memverifikasi..." : "Masuk dengan Akun"}</span>
          </Button>
        </form>

        {!supabaseActive && (
          <div className="mt-6 space-y-3 border-t border-border pt-6">
            <div className="space-y-1">
              <p className="text-xs font-bold text-ink">
                Akses Cepat Simulasi RBAC (Tanpa Supabase Live)
              </p>
              <p className="text-xs leading-relaxed text-ink-muted">
                Karena <code>.env.local</code> masih memakai placeholder
                Supabase, Anda dapat langsung menguji pemisahan hak akses
                berbasis peran:
              </p>
            </div>

            <div className="grid gap-2.5">
              <button
                type="button"
                disabled={demoLoading !== null}
                onClick={() => handleDemoLogin("staff")}
                className="flex items-start gap-3 rounded-xl border border-border bg-surface-muted/70 p-3.5 text-left transition-[background-color,border-color] duration-150 hover:border-primary/40 hover:bg-surface-muted disabled:opacity-50"
              >
                <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-ink">
                      {demoLoading === "staff"
                        ? "Membuka sesi Staf..."
                        : "Masuk sebagai Staf Redaksi"}
                    </span>
                    <Badge variant="neutral">staff</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Siti Rahmah Palembang — Nama penulis terkunci otomatis, kurasi
                    submisi &amp; medsos aktif, modul Pengaduan diblokir.
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={demoLoading !== null}
                onClick={() => handleDemoLogin("admin")}
                className="flex items-start gap-3 rounded-xl border border-primary/35 bg-primary-soft/60 p-3.5 text-left transition-[background-color,border-color] duration-150 hover:bg-primary-soft disabled:opacity-50"
              >
                <Shield className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-ink">
                      {demoLoading === "admin"
                        ? "Membuka sesi Admin..."
                        : "Masuk sebagai Super Admin"}
                    </span>
                    <Badge variant="primary">admin</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    M. Alfarizi Pratama — Akses penuh, hak override nama
                    penulis, &amp; akses modul Pengaduan Warga.
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
