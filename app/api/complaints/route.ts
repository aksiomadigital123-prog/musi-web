import { NextRequest, NextResponse } from "next/server";
import { createPublicComplaint } from "@/lib/data/repository";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, slugify } from "@/lib/utils";
import type { ComplaintUrgency } from "@/types/database.types";

const ALLOWED_URGENCIES: ComplaintUrgency[] = ["low", "medium", "emergency"];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const category = String(formData.get("category") ?? "").trim();
    const urgency = String(
      formData.get("urgency") ?? "medium"
    ) as ComplaintUrgency;
    const description = String(formData.get("description") ?? "").trim();
    const isAnonymous = String(formData.get("is_anonymous")) === "true";
    const reporterName = String(formData.get("reporter_name") ?? "").trim();
    const reporterContact = String(
      formData.get("reporter_contact") ?? ""
    ).trim();
    const proof = formData.get("proof") as File | null;

    if (!category || description.length < 15) {
      return NextResponse.json(
        {
          error:
            "Kategori wajib dipilih dan deskripsi masalah minimal 15 karakter.",
        },
        { status: 400 }
      );
    }

    if (!ALLOWED_URGENCIES.includes(urgency)) {
      return NextResponse.json(
        { error: "Tingkat urgensi tidak valid." },
        { status: 400 }
      );
    }

    if (!isAnonymous && (!reporterName || !reporterContact)) {
      return NextResponse.json(
        {
          error:
            "Nama dan kontak wajib diisi apabila tidak menggunakan mode Lapor Anonim.",
        },
        { status: 400 }
      );
    }

    let proofPath: string | null = null;

    if (proof && proof.size > 0) {
      if (!/\.(jpg|jpeg|png|webp|pdf)$/i.test(proof.name)) {
        return NextResponse.json(
          { error: "Format bukti harus gambar (JPG/PNG/WebP) atau PDF." },
          { status: 400 }
        );
      }
      if (proof.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Ukuran bukti lampiran maksimal 10 MB." },
          { status: 400 }
        );
      }

      const ext = proof.name.split(".").pop();
      const safeName = `${Date.now()}-${slugify(proof.name.replace(/\.[^.]+$/, ""))}.${ext}`;

      if (isSupabaseConfigured()) {
        const supabase = await createClient();
        if (supabase) {
          const buffer = await proof.arrayBuffer();
          const { data: uploaded, error: uploadError } = await supabase.storage
            .from("complaint-proofs")
            .upload(safeName, buffer, {
              contentType: proof.type || "application/octet-stream",
              upsert: false,
            });
          if (uploadError) {
            return NextResponse.json(
              { error: `Gagal mengunggah bukti: ${uploadError.message}` },
              { status: 500 }
            );
          }
          proofPath = uploaded.path;
        }
      } else {
        proofPath = `demo-proofs/${safeName}`;
      }
    }

    const complaint = await createPublicComplaint({
      category,
      urgency,
      description,
      proof_path: proofPath,
      is_anonymous: isAnonymous,
      reporter_name: isAnonymous ? null : reporterName,
      reporter_contact: isAnonymous ? null : reporterContact,
    });

    return NextResponse.json({ complaint }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal mengirim pengaduan." },
      { status: 500 }
    );
  }
}
