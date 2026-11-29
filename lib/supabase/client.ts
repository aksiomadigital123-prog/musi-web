import { createBrowserClient } from "@supabase/ssr";
import { isSupabaseConfigured } from "@/lib/utils";

export function createClient() {
  if (!isSupabaseConfigured()) {
    console.warn(
      "[Supabase Client] Konfigurasi NEXT_PUBLIC_SUPABASE_URL / ANON_KEY belum diisi (mode demo lokal)."
    );
    return null;
  }

  try {
    return createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  } catch (err) {
    console.error("[Supabase Client] Gagal menginisialisasi browser client:", err);
    return null;
  }
}
