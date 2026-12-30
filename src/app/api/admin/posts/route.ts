import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { deletePost, getPosts, savePost } from "@/lib/data-service";
import { requireAdminAuth } from "@/lib/supabase/server";
import { calcReadingTime, slugifyVietnamese } from "@/lib/utils";
import type { Post } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }
  const posts = await getPosts({ publishedOnly: false });
  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<Post>;
    if (!body.title?.trim()) {
      return NextResponse.json(
        { error: "Tiêu đề bài viết không được để trống." },
        { status: 400 }
      );
    }

    const slug = body.slug?.trim()
      ? slugifyVietnamese(body.slug)
      : slugifyVietnamese(body.title);

    const content = body.content || "";
    const saved = await savePost({
      id: body.id,
      title: body.title.trim(),
      slug,
      excerpt: body.excerpt?.trim() || content.slice(0, 160).replace(/[#*`]/g, ""),
      content,
      cover_image: body.cover_image?.trim() || "/images/hero-showcase.jpg",
      cover_alt: body.cover_alt?.trim() || body.title.trim(),
      category: body.category?.trim() || "Kinh nghiệm thuê máy",
      tags: Array.isArray(body.tags) ? body.tags.filter(Boolean) : [],
      author_name: body.author_name?.trim() || "Hạt Dẻ Camera",
      status: body.status || "draft",
      is_featured: Boolean(body.is_featured),
      reading_time_minutes: calcReadingTime(content),
      related_camera_ids: Array.isArray(body.related_camera_ids)
        ? body.related_camera_ids
        : [],
      focus_keyword: body.focus_keyword?.trim() || "",
      seo_title: body.seo_title?.trim() || body.title.trim(),
      seo_description:
        body.seo_description?.trim() || body.excerpt?.trim() || "",
      canonical_url: body.canonical_url?.trim() || "",
      og_image:
        body.og_image?.trim() ||
        body.cover_image?.trim() ||
        "/images/hero-showcase.jpg",
      noindex: Boolean(body.noindex),
      published_at: body.published_at || null,
    });

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${saved.slug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/posts");

    return NextResponse.json({ post: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi lưu bài viết." },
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
      return NextResponse.json({ error: "Thiếu ID bài viết." }, { status: 400 });
    }
    await deletePost(id);
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/posts");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi xóa bài viết." },
      { status: 500 }
    );
  }
}
