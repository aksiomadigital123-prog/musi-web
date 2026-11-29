import { NextRequest, NextResponse } from "next/server";
import { createPublicSubmission } from "@/lib/data/repository";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, slugify } from "@/lib/utils";
import type { ArticleRubric } from "@/types/database.types";

const ALLOWED_RUBRICS: ArticleRubric[] = [
  "news",
  "report",
  "feature",
  "opinion",
  "panduan",
];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const senderName = String(formData.get("sender_name") ?? "").trim();
    const whatsappNumber = String(formData.get("whatsapp_number") ?? "").trim();
    const targetRubric = String(
      formData.get("target_rubric") ?? "opinion"
    ) as ArticleRubric;
    const title = String(formData.get("title") ?? "").trim();
    const contentText = String(formData.get("content_text") ?? "").trim();
    const file = formData.get("file") as File | null;

    if (!senderName || !whatsappNumber || !title) {
      return NextResponse.json(
        { error: "Nama, nomor WhatsApp, dan judul tulisan wajib diisi." },
        { status: 400 }
      );
    }

    if (!ALLOWED_RUBRICS.includes(targetRubric)) {
      return NextResponse.json(
        { error: "Rubrik target tidak valid." },
        { status: 400 }
      );
    }

    if (!contentText && (!file || file.size === 0)) {
      return NextResponse.json(
        { error: "Mohon isi teks naskah atau unggah berkas .docx / .pdf." },
        { status: 400 }
      );
    }

    let filePath: string | null = null;
    let fileName: string | null = null;

    if (file && file.size > 0) {
      if (!/\.(pdf|docx|doc)$/i.test(file.name)) {
        return NextResponse.json(
          { error: "Format dokumen harus .pdf atau .docx." },
          { status: 400 }
        );
      }
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Ukuran file maksimal 10 MB." },
          { status: 400 }
        );
      }

      fileName = file.name;
      const safeName = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${file.name.split(".").pop()}`;

      if (isSupabaseConfigured()) {
        const supabase = await createClient();
        if (supabase) {
          const buffer = await file.arrayBuffer();
          const { data: uploaded, error: uploadError } = await supabase.storage
            .from("submissions")
            .upload(safeName, buffer, {
              contentType: file.type || "application/octet-stream",
              upsert: false,
            });
          if (uploadError) {
            return NextResponse.json(
              { error: `Gagal mengunggah dokumen: ${uploadError.message}` },
              { status: 500 }
            );
          }
          filePath = uploaded.path;
        }
      } else {
        filePath = `demo-submissions/${safeName}`;
      }
    }

    const submission = await createPublicSubmission({
      sender_name: senderName,
      whatsapp_number: whatsappNumber,
      target_rubric: targetRubric,
      title,
      content_text: contentText || null,
      file_path: filePath,
      file_name: fileName,
    });

    return NextResponse.json({ submission }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal memproses pengiriman tulisan." },
      { status: 500 }
    );
  }
}
