import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getLandingContent, updateLandingContent } from "@/lib/data-service";
import { requireAdminAuth } from "@/lib/supabase/server";
import type { LandingContent } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }
  const content = await getLandingContent();
  return NextResponse.json({ content });
}

export async function PUT(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<LandingContent>;
    const updated = await updateLandingContent(body);
    revalidatePath("/");
    revalidatePath("/admin/content");
    return NextResponse.json({ content: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi lưu nội dung." },
      { status: 500 }
    );
  }
}
