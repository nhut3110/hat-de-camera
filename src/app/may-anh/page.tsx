import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, SlidersHorizontal } from "lucide-react";
import { getCameras, getSiteSettings } from "@/lib/data-service";
import { formatCompactVND, formatVND, getCategoryLabel } from "@/lib/utils";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Kho Máy Ảnh & Thiết Bị Cho Thuê Đà Nẵng",
    description: `Danh sách đầy đủ máy ảnh, gimbal và phụ kiện cho thuê tại ${settings.shop_name} (${settings.district_city}). Cập nhật giá thuê theo buổi, ngày, tuần minh bạch.`,
    alternates: { canonical: "/may-anh" },
  };
}

export default async function CamerasCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [settings, cameras] = await Promise.all([
    getSiteSettings(),
    getCameras({ includeHidden: false }),
  ]);

  const categories = [
    { key: "all", label: "Tất cả thiết bị" },
    { key: "mirrorless", label: "Mirrorless" },
    { key: "vlog-gimbal", label: "Vlog & Gimbal" },
    { key: "lens", label: "Ống kính" },
    { key: "accessory", label: "Phụ kiện" },
  ];

  const activeCategory = category || "all";
  const filtered =
    activeCategory === "all"
      ? cameras
      : cameras.filter((c) => c.category === activeCategory);

  return (
    <div className="min-h-screen bg-obsidian text-cream">
      <Navbar settings={settings} />

      <main className="hero-ambient py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
              DANH MỤC THIẾT BỊ · {settings.shop_name.toUpperCase()}
            </span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-cream sm:text-5xl">
              Kho máy ảnh &{" "}
              <span className="font-serif font-normal italic text-chestnut">
                thiết bị quay chụp.
              </span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-cream-muted sm:text-base">
              Tất cả thiết bị đều được bảo dưỡng, vệ sinh cảm biến trước khi giao
              và tặng kèm combo pin + thẻ nhớ + đầu đọc ảnh sang điện thoại.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-xs text-cream-muted">
              <SlidersHorizontal className="h-3.5 w-3.5 text-chestnut" />
              Lọc:
            </span>
            {categories.map((cat) => {
              const active = activeCategory === cat.key;
              return (
                <Link
                  key={cat.key}
                  href={
                    cat.key === "all" ? "/may-anh" : `/may-anh?category=${cat.key}`
                  }
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-chestnut text-obsidian"
                      : "border border-white/10 bg-white/[0.03] text-cream-muted hover:border-white/25 hover:text-cream"
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </div>

          {/* Cameras Grid */}
          {filtered.length === 0 ? (
            <div className="glass-panel mt-10 rounded-3xl p-12 text-center">
              <p className="text-sm text-cream-muted">
                Chưa có thiết bị nào trong danh mục này. Shop sẽ sớm bổ sung thêm
                máy mới!
              </p>
              <Link
                href="/may-anh"
                className="mt-4 inline-block rounded-full bg-cream px-5 py-2 text-xs font-semibold text-obsidian"
              >
                Xem tất cả thiết bị
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((cam) => (
                <article
                  key={cam.id}
                  className="group glass-panel flex flex-col overflow-hidden rounded-3xl transition hover:border-chestnut/45"
                >
                  <Link
                    href={`/may-anh/${cam.slug}`}
                    className="relative aspect-[4/3] overflow-hidden bg-[#0D0B09]"
                  >
                    <img
                      src={cam.cover_image}
                      alt={`Cho thuê ${cam.name} tại Đà Nẵng`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[10px] text-cream backdrop-blur-md">
                      {cam.brand} · {getCategoryLabel(cam.category)}
                    </span>
                    <span className="absolute right-3 bottom-3 rounded-full bg-black/80 px-3 py-1 font-mono text-xs font-semibold text-chestnut backdrop-blur-md">
                      {formatVND(cam.pricing.daily)}/ngày
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <Link href={`/may-anh/${cam.slug}`}>
                        <h2 className="text-xl font-semibold text-cream transition group-hover:text-chestnut">
                          {cam.name}
                        </h2>
                      </Link>
                      {cam.status === "available" ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-viewfinder">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Sẵn sàng
                        </span>
                      ) : (
                        <span className="font-mono text-[11px] text-amber-300">
                          Bảo trì
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-chestnut">
                      {cam.tagline}
                    </p>
                    <p className="mt-2.5 flex-1 text-xs leading-relaxed text-cream-muted">
                      {cam.short_description}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-white/[0.06] bg-black/30 p-3 text-center font-mono text-[11px]">
                      <div>
                        <span className="block text-[10px] text-cream-muted">
                          Buổi
                        </span>
                        <span className="font-semibold text-cream">
                          {formatCompactVND(cam.pricing.half_day)}
                        </span>
                      </div>
                      <div className="border-x border-white/[0.07]">
                        <span className="block text-[10px] text-chestnut">
                          1 ngày
                        </span>
                        <span className="font-semibold text-cream">
                          {formatCompactVND(cam.pricing.daily)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-cream-muted">
                          2+ ngày
                        </span>
                        <span className="font-semibold text-viewfinder">
                          {formatCompactVND(cam.pricing.two_days)}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={`/may-anh/${cam.slug}`}
                      className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-cream py-2.5 text-xs font-semibold text-obsidian transition hover:bg-chestnut"
                    >
                      Xem lịch trống & Đặt máy
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings} showCta={false} />
    </div>
  );
}
