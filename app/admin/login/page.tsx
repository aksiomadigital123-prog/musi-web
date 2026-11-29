import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getCurrentEditorialUser } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masuk Ruang Redaksi",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const targetRedirect =
    sp.redirect &&
    sp.redirect.startsWith("/admin") &&
    sp.redirect !== "/admin/login"
      ? sp.redirect
      : "/admin";

  // Jangan pernah redirect keluar dari /admin/login jika terdapat parameter error autentikasi
  if (!sp.error) {
    const actor = await getCurrentEditorialUser();
    if (actor) {
      redirect(targetRedirect);
    }
  }

  return (
    <section className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <LoginForm
        supabaseActive={isSupabaseConfigured()}
        redirectTo={targetRedirect}
        initialError={sp.error}
      />
    </section>
  );
}
