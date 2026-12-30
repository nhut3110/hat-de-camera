import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Search } from "lucide-react";
import { getPosts, getSiteSettings } from "@/lib/data-service";
import { formatVietnameseDate } from "@/lib/utils";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Blog & Kinh Nghiệm Thuê Máy Ảnh Đà Nẵng",
    description: `Cẩm nang chọn máy ảnh du lịch Đà Nẵng – Hội An, công thức màu film Fujifilm X-T3, mẹo quay DJI Pocket 4 và góc chụp đẹp từ ${settings.shop_name}.`,
    alternates: { canonical: "/blog" },
  };
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const [settings, posts] = await Promise.all([
    getSiteSettings(),
    getPosts({ publishedOnly: true }),
  ]);

  const categories = Array.from(new Set(posts.map((p) => p.category)));
  const query = (q || "").trim().toLowerCase();

  const filtered = posts.filter((p) => {
    if (category && p.category !== category) return false;
    if (query) {
      return (
        p.title.toLowerCase().includes(query) ||
        p.excerpt.toLowerCase().includes(query) ||
        p.tags.some((t) => t.toLowerCase().includes(query))
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-obsidian text-cream">
      <Navbar settings={settings} />

      <main className="hero-ambient py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
                TẠP CHÍ & GÓC ẢNH ĐÀ NẴNG
              </span>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-cream sm:text-5xl">
                Kinh nghiệm thuê máy &{" "}
                <span className="font-serif font-normal italic text-chestnut">
                  preset màu đẹp.
                </span>
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-cream-muted sm:text-base">
                Chia sẻ thực tế từ {settings.shop_name}: cách chọn máy hợp chuyến
                đi, công thức màu film ăn liền và bản đồ góc chụp đẹp quanh Đà Nẵng.
              </p>
            </div>

            <form method="GET" action="/blog" className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cream-muted" />
              <input
                type="search"
                name="q"
                defaultValue={q || ""}
                placeholder="Tìm bài viết, Fujifilm, Pocket 4..."
                className="w-full rounded-full border border-white/12 bg-black/40 py-2.5 pr-4 pl-10 text-sm text-cream outline-none focus:border-chestnut"
              />
            </form>
          </div>

          {/* Categories */}
          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              href="/blog"
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                !category
                  ? "bg-chestnut text-obsidian"
                  : "border border-white/10 bg-white/[0.03] text-cream-muted hover:text-cream"
              }`}
            >
              Tất cả ({posts.length})
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/blog?category=${encodeURIComponent(cat)}`}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  category === cat
                    ? "bg-chestnut text-obsidian"
                    : "border border-white/10 bg-white/[0.03] text-cream-muted hover:text-cream"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>

          {/* Posts Grid */}
          {filtered.length === 0 ? (
            <div className="glass-panel mt-10 rounded-3xl p-12 text-center text-sm text-cream-muted">
              Không tìm thấy bài viết phù hợp.
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group glass-panel flex flex-col overflow-hidden rounded-3xl transition hover:border-chestnut/45"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#0D0B09]">
                    <img
                      src={post.cover_image}
                      alt={post.cover_alt || post.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-black/75 px-3 py-1 font-mono text-[10px] text-chestnut backdrop-blur-md">
                      {post.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-3 font-mono text-[11px] text-cream-muted">
                      <span>
                        {formatVietnameseDate(post.published_at || post.created_at)}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {post.reading_time_minutes} phút đọc
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-semibold leading-snug text-cream transition group-hover:text-chestnut">
                      {post.title}
                    </h2>
                    <p className="mt-2.5 flex-1 text-xs leading-relaxed text-cream-muted sm:text-sm">
                      {post.excerpt}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-chestnut">
                      Đọc bài viết
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings} showCta={false} />
    </div>
  );
}
