import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSiteSettings, updateSiteSettings } from "@/lib/data-service";
import { requireAdminAuth } from "@/lib/supabase/server";
import type { SiteSettings } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<SiteSettings>;
    const updated = await updateSiteSettings(body);
    revalidatePath("/");
    revalidatePath("/may-anh");
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/settings");
    return NextResponse.json({ settings: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi lưu cài đặt." },
      { status: 500 }
    );
  }
}
