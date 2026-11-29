import { NextRequest, NextResponse } from "next/server";
import {
  getComplaintsAdmin,
  getCurrentEditorialUser,
  updateComplaintAdmin,
} from "@/lib/data/repository";
import type { ComplaintStatus } from "@/types/database.types";

export async function GET() {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (actor.role !== "admin") {
    return NextResponse.json(
      { error: "Akses ditolak: Modul Pengaduan khusus Super Admin." },
      { status: 403 }
    );
  }

  const complaints = await getComplaintsAdmin(actor);
  return NextResponse.json({ complaints });
}

export async function PATCH(request: NextRequest) {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (actor.role !== "admin") {
    return NextResponse.json(
      { error: "Akses ditolak: Modul Pengaduan khusus Super Admin." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      status?: ComplaintStatus;
      investigation_notes?: string | null;
    };

    if (!body.id) {
      return NextResponse.json(
        { error: "ID tiket aduan wajib disertakan." },
        { status: 400 }
      );
    }

    const updated = await updateComplaintAdmin(
      body.id,
      {
        status: body.status,
        investigation_notes: body.investigation_notes,
      },
      actor
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Tiket aduan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ complaint: updated });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal memperbarui aduan." },
      { status: 500 }
    );
  }
}
