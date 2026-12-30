import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import type { Post } from "@/types/database";
import { formatVietnameseDate } from "@/lib/utils";

export function BlogPreview({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return null;

  return (
    <section
      id="blog"
      className="scroll-mt-20 border-t border-white/[0.06] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
              GÓC ẢNH & KINH NGHIỆM SEO
            </span>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-cream sm:text-5xl">
              Cẩm nang chụp đẹp{" "}
              <span className="font-serif font-normal italic text-chestnut">
                tại Đà Nẵng.
              </span>
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-4 py-2 text-xs font-medium text-cream-muted transition hover:border-chestnut/50 hover:text-cream"
          >
            Xem tất cả bài viết
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {posts.slice(0, 3).map((post) => (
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
                <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-chestnut backdrop-blur-md">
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

                <h3 className="mt-3 line-clamp-2 text-lg font-semibold leading-snug text-cream transition group-hover:text-chestnut">
                  {post.title}
                </h3>
                <p className="mt-2.5 line-clamp-3 flex-1 text-xs leading-relaxed text-cream-muted sm:text-sm">
                  {post.excerpt}
                </p>

                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-chestnut">
                  Đọc chi tiết
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
