import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { deleteCamera, getCameras, saveCamera } from "@/lib/data-service";
import { requireAdminAuth } from "@/lib/supabase/server";
import { slugifyVietnamese } from "@/lib/utils";
import type { Camera } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }
  const cameras = await getCameras({ includeHidden: true });
  return NextResponse.json({ cameras });
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<Camera>;
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Tên thiết bị không được trống." }, { status: 400 });
    }

    const slug = body.slug?.trim()
      ? slugifyVietnamese(body.slug)
      : slugifyVietnamese(body.name);

    const saved = await saveCamera({
      id: body.id,
      name: body.name.trim(),
      slug,
      brand: body.brand?.trim() || "Khác",
      category: body.category || "mirrorless",
      tagline: body.tagline?.trim() || "",
      short_description: body.short_description?.trim() || "",
      description: body.description?.trim() || "",
      cover_image: body.cover_image?.trim() || "/images/hero-showcase.jpg",
      gallery: Array.isArray(body.gallery) ? body.gallery.filter(Boolean) : [],
      pricing: {
        half_day: Number(body.pricing?.half_day) || 150000,
        daily: Number(body.pricing?.daily) || 250000,
        two_days: Number(body.pricing?.two_days) || 220000,
        weekly: Number(body.pricing?.weekly) || 1350000,
      },
      deposit_info:
        body.deposit_info?.trim() || "CCCD gắn chip + Cọc nhẹ linh hoạt",
      deposit_amount: Number(body.deposit_amount) || 500000,
      quantity: Math.max(1, Number(body.quantity) || 1),
      status: body.status || "available",
      is_featured: body.is_featured ?? true,
      sort_order: Number(body.sort_order) || 99,
      best_for: Array.isArray(body.best_for) ? body.best_for.filter(Boolean) : [],
      specs: Array.isArray(body.specs)
        ? body.specs.filter((s) => s.label && s.value)
        : [],
      included_accessories: Array.isArray(body.included_accessories)
        ? body.included_accessories.filter(Boolean)
        : [],
      highlight_exif: body.highlight_exif?.trim() || "",
      accent_color: body.accent_color?.trim() || "#E89B4F",
      seo_title: body.seo_title?.trim() || `Thuê ${body.name.trim()} Đà Nẵng | Hạt Dẻ Camera`,
      seo_description:
        body.seo_description?.trim() || body.short_description?.trim() || "",
      seo_keywords: Array.isArray(body.seo_keywords)
        ? body.seo_keywords.filter(Boolean)
        : [],
      og_image: body.og_image?.trim() || body.cover_image?.trim() || "/images/hero-showcase.jpg",
    });

    revalidatePath("/");
    revalidatePath("/may-anh");
    revalidatePath(`/may-anh/${saved.slug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin");
    revalidatePath("/admin/cameras");

    return NextResponse.json({ camera: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi lưu thiết bị." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  return POST(request);
}

export async function DELETE(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID thiết bị." }, { status: 400 });
    }
    await deleteCamera(id);
    revalidatePath("/");
    revalidatePath("/may-anh");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/cameras");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi xóa thiết bị." },
      { status: 500 }
    );
  }
}
