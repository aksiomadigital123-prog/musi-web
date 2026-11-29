import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/utils";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname.startsWith("/admin");
  const isLoginRoute = pathname === "/admin/login";

  if (!isSupabaseConfigured()) {
    // Mode Preview Demo: izinkan akses /admin jika cookie demo aktif, selain itu arahkan ke /admin/login
    if (isAdminRoute && !isLoginRoute) {
      const demoRole = request.cookies.get("mj_demo_role")?.value;
      if (demoRole !== "staff" && demoRole !== "admin") {
        const loginUrl = new URL("/admin/login", request.url);
        loginUrl.searchParams.set("redirect", pathname);
        return NextResponse.redirect(loginUrl);
      }
      // RBAC guard: staff tidak boleh mengakses modul pengaduan & manajemen redaksi
      if (
        demoRole === "staff" &&
        (pathname.startsWith("/admin/complaints") ||
          pathname.startsWith("/admin/users"))
      ) {
        const adminHome = new URL("/admin", request.url);
        adminHome.searchParams.set("denied", "role");
        return NextResponse.redirect(adminHome);
      }
    }
    return supabaseResponse;
  }

  let supabase;
  try {
    supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(
            cookiesToSet: {
              name: string;
              value: string;
              options: CookieOptions;
            }[]
          ) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            supabaseResponse = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      }
    );
  } catch (err) {
    console.error(
      "[Middleware][Supabase] Gagal menginisialisasi Supabase client:",
      err
    );
    if (isAdminRoute && !isLoginRoute) {
      const url = new URL("/admin/login", request.url);
      url.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  let user = null;
  try {
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) {
      const isMissingSession =
        authError.name === "AuthSessionMissingError" ||
        authError.message?.toLowerCase().includes("session missing");
      if (!isMissingSession) {
        console.error("[Middleware][Supabase] Gagal memverifikasi auth.getUser():", {
          pathname,
          name: authError.name,
          message: authError.message,
          status: authError.status,
        });
      }
    } else {
      user = authUser;
    }
  } catch (err) {
    console.error(
      "[Middleware][Supabase] Koneksi gagal saat memanggil auth.getUser():",
      err
    );
  }

  // Proteksi seluruh rute /admin/* selain /admin/login
  if (isAdminRoute && !isLoginRoute) {
    if (!user) {
      const url = new URL("/admin/login", request.url);
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }

    try {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, is_active")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        console.error(
          "[Middleware][Supabase] Query tabel profiles gagal:",
          {
            pathname,
            userId: user.id,
            code: profileError.code,
            message: profileError.message,
            details: profileError.details,
          }
        );
        const url = new URL("/admin/login", request.url);
        url.searchParams.set("error", "unauthorized");
        return NextResponse.redirect(url);
      }

      if (!profile || !profile.is_active) {
        console.warn(
          "[Middleware][Supabase] Profil redaksi null atau belum aktif untuk user:",
          {
            pathname,
            userId: user.id,
            email: user.email,
            profileFound: Boolean(profile),
            isActive: profile?.is_active ?? false,
          }
        );
        const url = new URL("/admin/login", request.url);
        url.searchParams.set("error", "unauthorized");
        return NextResponse.redirect(url);
      }

      if (
        profile.role === "staff" &&
        (pathname.startsWith("/admin/complaints") ||
          pathname.startsWith("/admin/users"))
      ) {
        const url = new URL("/admin", request.url);
        url.searchParams.set("denied", "role");
        return NextResponse.redirect(url);
      }
    } catch (err) {
      console.error(
        "[Middleware][Supabase] Exception saat mengambil profil redaksi:",
        err
      );
      const url = new URL("/admin/login", request.url);
      url.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(url);
    }
  }

  // Pada /admin/login: JANGAN redirect ke /admin bila user belum login, ada ?error=..., atau profil tidak aktif/error
  if (isLoginRoute && user && !request.nextUrl.searchParams.has("error")) {
    try {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, is_active")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        console.error(
          "[Middleware][Supabase] Query profil di /admin/login gagal:",
          {
            userId: user.id,
            code: profileError.code,
            message: profileError.message,
          }
        );
        return supabaseResponse;
      }

      if (profile && profile.is_active) {
        const redirectParam = request.nextUrl.searchParams.get("redirect");
        const targetPath =
          redirectParam &&
          redirectParam.startsWith("/admin") &&
          redirectParam !== "/admin/login"
            ? redirectParam
            : "/admin";
        return NextResponse.redirect(new URL(targetPath, request.url));
      }

      // User login auth tapi profil null/nonaktif -> biarkan tetap di /admin/login tanpa loop redirect ke /admin
      console.warn(
        "[Middleware][Supabase] User memiliki sesi auth di /admin/login namun profil belum aktif/terdaftar:",
        { userId: user.id, email: user.email }
      );
    } catch (err) {
      console.error(
        "[Middleware][Supabase] Exception pengecekan profil di /admin/login:",
        err
      );
    }
  }

  return supabaseResponse;
}
