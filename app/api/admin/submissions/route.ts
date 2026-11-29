import { NextRequest, NextResponse } from "next/server";
import {
  convertSubmissionToDraft,
  getCurrentEditorialUser,
  getSubmissionsAdmin,
  updateSubmissionAdmin,
} from "@/lib/data/repository";
import type { SubmissionStatus } from "@/types/database.types";

export async function GET() {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  const submissions = await getSubmissionsAdmin();
  return NextResponse.json({ submissions });
}

export async function PATCH(request: NextRequest) {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      action?: "convert" | "update";
      status?: SubmissionStatus;
      curator_notes?: string | null;
    };

    if (!body.id) {
      return NextResponse.json(
        { error: "ID submisi wajib disertakan." },
        { status: 400 }
      );
    }

    if (body.action === "convert") {
      const article = await convertSubmissionToDraft(body.id, actor);
      return NextResponse.json({ convertedArticle: article });
    }

    const updated = await updateSubmissionAdmin(body.id, {
      status: body.status,
      curator_notes: body.curator_notes,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Submisi tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ submission: updated });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal memperbarui submisi." },
      { status: 500 }
    );
  }
}
