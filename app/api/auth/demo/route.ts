import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/utils";

export async function POST(request: NextRequest) {
  if (isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Mode demo dinonaktifkan karena Supabase sudah aktif." },
      { status: 403 }
    );
  }

  const body = (await request.json()) as { role?: string; action?: string };

  if (body.action === "logout") {
    const res = NextResponse.json({ ok: true });
    res.cookies.delete("mj_demo_role");
    return res;
  }

  if (body.role !== "staff" && body.role !== "admin") {
    return NextResponse.json(
      { error: "Peran demo harus staff atau admin." },
      { status: 400 }
    );
  }

  const res = NextResponse.json({ ok: true, role: body.role });
  res.cookies.set("mj_demo_role", body.role, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return res;
}
