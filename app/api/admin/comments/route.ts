import { NextRequest, NextResponse } from "next/server";
import {
  getAllCommentsAdmin,
  getCurrentEditorialUser,
  moderateCommentAdmin,
} from "@/lib/data/repository";

export async function GET() {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  const comments = await getAllCommentsAdmin();
  return NextResponse.json({ comments });
}

export async function PATCH(request: NextRequest) {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      action?: "approve" | "reject" | "delete";
    };
    if (!body.id || !body.action) {
      return NextResponse.json(
        { error: "ID komentar dan aksi wajib diisi." },
        { status: 400 }
      );
    }
    await moderateCommentAdmin(body.id, body.action);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal memoderasi komentar." },
      { status: 500 }
    );
  }
}
