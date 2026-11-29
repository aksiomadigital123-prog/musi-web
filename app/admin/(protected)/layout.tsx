import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getCurrentEditorialUser } from "@/lib/data/repository";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    const supabase = await createClient();
    if (supabase) {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          redirect("/admin/login?error=unauthorized");
        }
      } catch (err) {
        console.error(
          "[AdminLayout][Supabase] Gagal memeriksa fallback sesi auth:",
          err
        );
      }
    }
    redirect("/admin/login");
  }

  return (
    <AdminShell actor={actor} isDemoMode={!isSupabaseConfigured()}>
      {children}
    </AdminShell>
  );
}
