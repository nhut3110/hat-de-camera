import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  createServiceRoleClient,
  createServerSupabaseClient,
  isSupabaseConfiguredServer,
  requireAdminAuth,
} from "@/lib/supabase/server";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

export async function POST(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "uploads").replace(
      /[^a-z0-9-_]/gi,
      ""
    );

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Không có tệp ảnh nào được chọn." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Chỉ hỗ trợ định dạng ảnh JPG, PNG, WebP, AVIF hoặc GIF." },
        { status: 400 }
      );
    }

    if (file.size > 6 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Dung lượng ảnh tối đa 6MB để tối ưu tốc độ SEO." },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload to Supabase Storage when configured
    if (isSupabaseConfiguredServer()) {
      const db = createServiceRoleClient() || (await createServerSupabaseClient());
      if (db) {
        const storagePath = `${folder}/${fileName}`;
        const { error: uploadError } = await db.storage
          .from("media")
          .upload(storagePath, buffer, {
            contentType: file.type,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Lỗi tải lên Supabase Storage: ${uploadError.message}`);
        }

        const {
          data: { publicUrl },
        } = db.storage.from("media").getPublicUrl(storagePath);

        return NextResponse.json({ url: publicUrl, storage: "supabase" });
      }
    }

    // Local demo mode fallback: save into public/uploads/
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const targetPath = path.join(uploadsDir, fileName);
    fs.writeFileSync(targetPath, buffer);

    return NextResponse.json({
      url: `/uploads/${fileName}`,
      storage: "local",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Tải ảnh thất bại." },
      { status: 500 }
    );
  }
}
