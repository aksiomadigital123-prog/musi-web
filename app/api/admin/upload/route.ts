import { NextRequest, NextResponse } from "next/server";
import { getCurrentEditorialUser } from "@/lib/data/repository";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, slugify } from "@/lib/utils";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXT_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function hasValidImageMagicBytes(bytes: Uint8Array, ext: string): boolean {
  if (bytes.length < 12) return false;
  if (ext === "jpg" || ext === "jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (ext === "png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (ext === "webp") {
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const webp = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    return riff === "RIFF" && webp === "WEBP";
  }
  return false;
}

export async function POST(request: NextRequest) {
  const actor = await getCurrentEditorialUser();
  if (!actor) {
    return NextResponse.json(
      { error: "Autentikasi redaksi diperlukan." },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const rawBucket = String(formData.get("bucket") ?? "media").trim();
    const rawFolder = String(formData.get("folder") ?? "popup")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "");

    if (!file || file.size === 0) {
      return NextResponse.json(
        { error: "Pilih berkas gambar terlebih dahulu." },
        { status: 400 }
      );
    }

    const ext = (file.name.split(".").pop() ?? "").toLowerCase();
    const expectedMime = ALLOWED_EXT_MIME[ext];
    const allowedMimeSet = new Set(["image/jpeg", "image/png", "image/webp"]);

    if (!expectedMime || (file.type && !allowedMimeSet.has(file.type.toLowerCase()))) {
      return NextResponse.json(
        { error: "Format gambar harus JPG, PNG, atau WebP." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Ukuran berkas gambar maksimal 5 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    if (!hasValidImageMagicBytes(bytes, ext)) {
      return NextResponse.json(
        { error: "Konten berkas tidak sesuai format gambar JPG, PNG, atau WebP." },
        { status: 400 }
      );
    }

    const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "flyer";
    const folder = rawFolder || "popup";
    const objectPath = `${folder}/${Date.now()}-${baseName}.${ext}`;

    if (!isSupabaseConfigured()) {
      const base64 = Buffer.from(bytes).toString("base64");
      return NextResponse.json(
        {
          url: `data:${expectedMime};base64,${base64}`,
          path: `demo/${objectPath}`,
          bucket: "demo",
        },
        { status: 201 }
      );
    }

    const supabase = await createClient();
    const adminClient = createAdminClient();
    const preferredBucket = rawBucket === "banners" ? "banners" : "media";
    const candidateBuckets =
      preferredBucket === "banners" ? ["banners", "media"] : ["media", "banners"];

    if (!supabase && !adminClient) {
      return NextResponse.json(
        { error: "Koneksi Supabase Storage tidak tersedia." },
        { status: 500 }
      );
    }

    let lastError = "Gagal mengunggah poster ke Supabase Storage.";

    // 1. Coba unggah menggunakan client pengguna terautentikasi
    if (supabase) {
      for (const bucket of candidateBuckets) {
        const { data: uploaded, error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(objectPath, bytes, {
            contentType: expectedMime,
            cacheControl: "3600",
            upsert: false,
          });

        if (!uploadError && uploaded) {
          const { data: pub } = supabase.storage
            .from(bucket)
            .getPublicUrl(uploaded.path);
          return NextResponse.json(
            { url: pub.publicUrl, path: uploaded.path, bucket },
            { status: 201 }
          );
        }

        if (uploadError) {
          lastError = uploadError.message;
          console.error(
            `[Upload][Supabase] Gagal upload ke bucket "${bucket}" sebagai ${actor.email}:`,
            uploadError.message
          );
        }
      }
    }

    // 2. Fallback melalui Admin Client (hanya setelah aktor editorial lolos verifikasi di atas)
    if (adminClient) {
      const targetBucket = preferredBucket;
      const { data: buckets } = await adminClient.storage.listBuckets();
      const exists = buckets?.some((b) => b.id === targetBucket || b.name === targetBucket);
      if (!exists) {
        await adminClient.storage.createBucket(targetBucket, {
          public: true,
          fileSizeLimit: MAX_FILE_SIZE_BYTES,
          allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
        });
      }

      const { data: uploaded, error: adminUploadErr } = await adminClient.storage
        .from(targetBucket)
        .upload(objectPath, bytes, {
          contentType: expectedMime,
          cacheControl: "3600",
          upsert: false,
        });

      if (!adminUploadErr && uploaded) {
        const { data: pub } = adminClient.storage
          .from(targetBucket)
          .getPublicUrl(uploaded.path);
        return NextResponse.json(
          { url: pub.publicUrl, path: uploaded.path, bucket: targetBucket },
          { status: 201 }
        );
      }

      if (adminUploadErr) {
        lastError = adminUploadErr.message;
        console.error(
          `[Upload][Supabase Admin] Gagal upload ke bucket "${targetBucket}":`,
          adminUploadErr.message
        );
      }
    }

    return NextResponse.json({ error: lastError }, { status: 500 });
  } catch (err) {
    console.error("[API][/api/admin/upload] Exception:", err);
    return NextResponse.json(
      { error: (err as Error).message || "Gagal mengunggah poster." },
      { status: 500 }
    );
  }
}
