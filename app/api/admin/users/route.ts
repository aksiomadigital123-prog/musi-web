import { NextRequest, NextResponse } from "next/server";
import {
  createEditorialUserAdmin,
  getCurrentEditorialUser,
  getEditorialUsersAdmin,
  updateEditorialUserRoleAdmin,
} from "@/lib/data/repository";
import type { UserRole } from "@/types/database.types";

export async function GET() {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (actor.role !== "admin") {
    return NextResponse.json(
      { error: "Akses ditolak: Khusus Super Admin." },
      { status: 403 }
    );
  }
  const users = await getEditorialUsersAdmin(actor);
  return NextResponse.json({ users });
}

export async function POST(request: NextRequest) {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (actor.role !== "admin") {
    return NextResponse.json(
      { error: "Akses ditolak: Khusus Super Admin." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      full_name?: string;
      role?: UserRole;
      affiliation?: string;
      password?: string;
    };

    if (!body.email || !body.full_name || !body.role) {
      return NextResponse.json(
        { error: "Email, nama lengkap, dan peran redaksi wajib diisi." },
        { status: 400 }
      );
    }

    const user = await createEditorialUserAdmin(
      {
        email: body.email,
        full_name: body.full_name,
        role: body.role,
        affiliation: body.affiliation ?? "Redaksi Musi Jurnal KEMASS",
        password: body.password,
      },
      actor
    );
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal menambah akun redaksi." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (actor.role !== "admin") {
    return NextResponse.json(
      { error: "Akses ditolak: Khusus Super Admin." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      role?: UserRole;
      is_active?: boolean;
      full_name?: string;
      affiliation?: string;
    };

    if (!body.id) {
      return NextResponse.json({ error: "ID akun wajib diisi." }, { status: 400 });
    }

    const updated = await updateEditorialUserRoleAdmin(
      body.id,
      {
        role: body.role,
        is_active: body.is_active,
        full_name: body.full_name,
        affiliation: body.affiliation,
      },
      actor
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Akun redaksi tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ user: updated });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal memperbarui akun redaksi." },
      { status: 500 }
    );
  }
}
