import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Tag, ArrowUpRight } from "lucide-react";
import {
  getCameras,
  getPostBySlug,
  getPosts,
  getSiteSettings,
} from "@/lib/data-service";
import { buildBlogPostingJsonLd } from "@/lib/seo";
import { formatVietnameseLongDate, formatVND } from "@/lib/utils";
import {
  MarkdownRenderer,
  extractHeadings,
} from "@/components/ui/MarkdownRenderer";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPostBySlug(slug),
    getSiteSettings(),
  ]);

  if (!post || post.status !== "published") {
    return { title: "Không tìm thấy bài viết" };
  }

  const title = post.seo_title || post.title;
  const description = post.seo_description || post.excerpt;
  const ogImage = post.og_image || post.cover_image;
  const hasBrandSuffix = title
    .toLowerCase()
    .includes(settings.shop_name.toLowerCase());

  return {
    title: hasBrandSuffix ? { absolute: title } : title,
    description,
    keywords: [post.focus_keyword, ...post.tags].filter(Boolean),
    alternates: {
      canonical: post.canonical_url || `/blog/${post.slug}`,
    },
    robots: post.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      title,
      description,
      url: `${settings.site_url}/blog/${post.slug}`,
      publishedTime: post.published_at || post.created_at,
      modifiedTime: post.updated_at,
      authors: [post.author_name],
      images: [{ url: ogImage, alt: post.cover_alt || post.title }],
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts, allCameras, settings] = await Promise.all([
    getPostBySlug(slug),
    getPosts({ publishedOnly: true }),
    getCameras({ includeHidden: false }),
    getSiteSettings(),
  ]);

  if (!post || post.status !== "published") {
    notFound();
  }

  const headings = extractHeadings(post.content);
  const relatedCameras =
    post.related_camera_ids.length > 0
      ? allCameras.filter((c) => post.related_camera_ids.includes(c.id))
      : allCameras.slice(0, 3);
  const otherPosts = allPosts.filter((p) => p.id !== post.id).slice(0, 2);
  const jsonLd = buildBlogPostingJsonLd(post, settings);

  return (
    <div className="min-h-screen bg-obsidian text-cream">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar settings={settings} />

      <main className="hero-ambient py-10 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs text-cream-muted transition hover:text-chestnut"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại Blog & Kinh nghiệm
          </Link>

          {/* Article Header */}
          <header className="mt-6 max-w-4xl">
            <span className="inline-block rounded-full border border-chestnut/35 bg-chestnut/10 px-3 py-1 font-mono text-xs text-chestnut">
              {post.category}
            </span>
            <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-cream sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-cream-muted sm:text-lg">
              {post.excerpt}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 font-mono text-xs text-cream-muted">
              <span>Bởi {post.author_name}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-chestnut" />
                {formatVietnameseLongDate(post.published_at || post.created_at)}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-chestnut" />
                {post.reading_time_minutes} phút đọc
              </span>
            </div>
          </header>

          {/* Featured Cover */}
          <div className="mt-8 overflow-hidden rounded-[28px] border border-white/10 bg-[#0D0B09]">
            <img
              src={post.cover_image}
              alt={post.cover_alt || post.title}
              className="aspect-[16/9] max-h-[480px] w-full object-cover"
            />
          </div>

          {/* Body + Sticky Sidebar TOC & Related Gear */}
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <article className="lg:col-span-8">
              <MarkdownRenderer content={post.content} />

              {post.tags.length > 0 ? (
                <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-white/[0.08] pt-6">
                  <Tag className="h-4 w-4 text-chestnut" />
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-cream-muted"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </article>

            <aside className="space-y-6 lg:col-span-4">
              {headings.length > 0 ? (
                <div className="glass-panel rounded-3xl p-5 lg:sticky lg:top-24">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-chestnut">
                    Mục lục bài viết
                  </h2>
                  <nav className="mt-3 space-y-2 text-xs">
                    {headings.map((h) => (
                      <a
                        key={h.id}
                        href={`#${h.id}`}
                        className={`block leading-snug text-cream-muted transition hover:text-cream ${
                          h.level === 3 ? "pl-3 text-[11px]" : "font-medium"
                        }`}
                      >
                        {h.text}
                      </a>
                    ))}
                  </nav>

                  {relatedCameras.length > 0 ? (
                    <div className="mt-6 border-t border-white/[0.08] pt-5">
                      <h3 className="font-mono text-xs uppercase tracking-wider text-viewfinder">
                        Thuê máy liên quan
                      </h3>
                      <div className="mt-3 space-y-2.5">
                        {relatedCameras.map((cam) => (
                          <Link
                            key={cam.id}
                            href={`/may-anh/${cam.slug}`}
                            className="group flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/30 p-2.5 transition hover:border-chestnut/45"
                          >
                            <img
                              src={cam.cover_image}
                              alt={cam.name}
                              className="h-12 w-14 shrink-0 rounded-xl object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-semibold text-cream group-hover:text-chestnut">
                                {cam.name}
                              </span>
                              <span className="block font-mono text-[11px] text-chestnut">
                                {formatVND(cam.pricing.daily)}/ngày
                              </span>
                            </div>
                            <ArrowUpRight className="h-3.5 w-3.5 text-cream-muted group-hover:text-chestnut" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </aside>
          </div>

          {otherPosts.length > 0 ? (
            <section className="mt-16 border-t border-white/[0.08] pt-10">
              <h2 className="text-xl font-semibold text-cream">
                Bài viết liên quan khác
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {otherPosts.map((other) => (
                  <Link
                    key={other.id}
                    href={`/blog/${other.slug}`}
                    className="glass-panel group flex gap-4 rounded-2xl p-4 transition hover:border-chestnut/45"
                  >
                    <img
                      src={other.cover_image}
                      alt={other.cover_alt || other.title}
                      className="h-20 w-28 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-chestnut">
                        {other.category}
                      </span>
                      <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-cream group-hover:text-chestnut">
                        {other.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </main>

      <Footer settings={settings} showCta={false} />
    </div>
  );
}
