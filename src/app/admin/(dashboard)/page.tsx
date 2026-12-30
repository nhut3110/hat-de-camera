import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Camera,
  CheckCircle2,
  FileText,
  Paintbrush,
  Plus,
  Settings,
  TrendingUp,
} from "lucide-react";
import {
  getBookings,
  getCameras,
  getPosts,
  getSiteSettings,
} from "@/lib/data-service";
import { formatVND, getStatusLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default async function AdminOverviewPage() {
  const [settings, cameras, bookings, posts] = await Promise.all([
    getSiteSettings(),
    getCameras({ includeHidden: true }),
    getBookings(),
    getPosts({ publishedOnly: false }),
  ]);

  const today = todayIso();
  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const activeRentals = bookings.filter((b) => b.status === "picked_up");
  const upcomingBookings = bookings
    .filter(
      (b) =>
        (b.status === "pending" ||
          b.status === "confirmed" ||
          b.status === "picked_up") &&
        b.end_date >= today
    )
    .sort((a, b) => a.start_date.localeCompare(b.start_date));

  const revenueEstimate = bookings
    .filter((b) => b.status !== "cancelled")
    .reduce((sum, b) => sum + (b.total_price || 0), 0);

  const publishedPosts = posts.filter((p) => p.status === "published");
  const activeSocials = settings.social_links.filter(
    (s) => s.is_active && s.url?.trim()
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
            TRUNG TÂM ĐIỀU HÀNH · {settings.shop_name.toUpperCase()}
          </span>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-cream sm:text-3xl">
            Xin chào, chúc tiệm đông khách hôm nay!
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-xs font-semibold text-obsidian transition hover:bg-chestnut"
          >
            <Plus className="h-3.5 w-3.5" />
            Tạo lịch cho thuê
          </Link>
          <Link
            href="/admin/posts"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-cream transition hover:border-chestnut/45"
          >
            <FileText className="h-3.5 w-3.5 text-chestnut" />
            Viết bài SEO mới
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-cream-muted">
            <span>Đơn chờ xác nhận</span>
            <CalendarClock className="h-4 w-4 text-chestnut" />
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold text-chestnut">
            {pendingBookings.length}
          </div>
          <div className="mt-1 text-[11px] text-cream-muted">
            {activeRentals.length} máy đang cho khách cầm hôm nay
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-cream-muted">
            <span>Doanh thu đơn hiện có</span>
            <TrendingUp className="h-4 w-4 text-viewfinder" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-cream">
            {formatVND(revenueEstimate)}
          </div>
          <div className="mt-1 text-[11px] text-cream-muted">
            Tổng từ {bookings.filter((b) => b.status !== "cancelled").length} lịch thuê hợp lệ
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-cream-muted">
            <span>Kho máy ảnh</span>
            <Camera className="h-4 w-4 text-chestnut" />
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold text-cream">
            {cameras.length}
          </div>
          <div className="mt-1 text-[11px] text-cream-muted">
            {cameras.filter((c) => c.status === "available").length} dòng đang mở cho thuê
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-cream-muted">
            <span>Bài viết SEO</span>
            <FileText className="h-4 w-4 text-viewfinder" />
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold text-cream">
            {publishedPosts.length}
          </div>
          <div className="mt-1 text-[11px] text-cream-muted">
            {posts.length - publishedPosts.length} bản nháp · {activeSocials.length} kênh MXH bật
          </div>
        </div>
      </div>

      {/* Main Split: Upcoming Schedule + Quick CMS Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-cream">
                Lịch giao & nhận máy sắp tới
              </h2>
              <p className="text-xs text-cream-muted">
                Các đơn đang thuê, đã giữ lịch và chờ gọi xác nhận
              </p>
            </div>
            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-medium text-chestnut hover:underline"
            >
              Mở lịch đầy đủ
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {upcomingBookings.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-8 text-center text-xs text-cream-muted">
              Chưa có lịch thuê nào sắp tới.
            </div>
          ) : (
            <div className="mt-5 divide-y divide-white/[0.07]">
              {upcomingBookings.slice(0, 6).map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-chestnut">
                        {b.booking_code}
                      </span>
                      <strong className="text-sm font-medium text-cream">
                        {b.camera_name}
                      </strong>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                          b.status === "pending"
                            ? "bg-amber-400/15 text-amber-300"
                            : b.status === "picked_up"
                              ? "bg-viewfinder/15 text-viewfinder"
                              : "bg-sky-400/15 text-sky-300"
                        }`}
                      >
                        {getStatusLabel(b.status)}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-cream-muted">
                      {b.customer_name} ·{" "}
                      <span className="font-mono">{b.customer_phone}</span> ·{" "}
                      <span className="font-mono text-cream/85">
                        {b.start_date} ({b.pickup_time}) → {b.end_date} (
                        {b.return_time})
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 sm:text-right">
                    <div className="font-mono text-sm font-semibold text-cream">
                      {formatVND(b.total_price)}
                    </div>
                    <div className="text-[11px] text-cream-muted">
                      {b.deposit_paid ? (
                        <span className="inline-flex items-center gap-1 text-viewfinder">
                          <CheckCircle2 className="h-3 w-3" /> Đã cọc
                        </span>
                      ) : (
                        "Chưa cọc"
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick CMS Launchpad */}
        <div className="space-y-4 lg:col-span-4">
          <div className="glass-panel rounded-3xl p-6">
            <h2 className="text-base font-semibold text-cream">
              Thao tác nhanh CMS
            </h2>
            <div className="mt-4 space-y-2.5">
              <Link
                href="/admin/cameras"
                className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 transition hover:border-chestnut/45"
              >
                <div className="flex items-center gap-3">
                  <Camera className="h-4 w-4 text-chestnut" />
                  <div>
                    <span className="block text-xs font-semibold text-cream">
                      Thêm máy ảnh / Lens mới
                    </span>
                    <span className="block text-[11px] text-cream-muted">
                      Mở rộng kho máy bất cứ lúc nào
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-cream-muted" />
              </Link>

              <Link
                href="/admin/content"
                className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 transition hover:border-chestnut/45"
              >
                <div className="flex items-center gap-3">
                  <Paintbrush className="h-4 w-4 text-chestnut" />
                  <div>
                    <span className="block text-xs font-semibold text-cream">
                      Sửa nội dung Landing Page
                    </span>
                    <span className="block text-[11px] text-cream-muted">
                      Hero, bảng phụ kiện, đánh giá, FAQ
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-cream-muted" />
              </Link>

              <Link
                href="/admin/settings"
                className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 transition hover:border-chestnut/45"
              >
                <div className="flex items-center gap-3">
                  <Settings className="h-4 w-4 text-viewfinder" />
                  <div>
                    <span className="block text-xs font-semibold text-cream">
                      Gắn link MXH & SEO toàn trang
                    </span>
                    <span className="block text-[11px] text-cream-muted">
                      Facebook, TikTok, Instagram, GA4, GSC
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-cream-muted" />
              </Link>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-5 text-xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-viewfinder">
              SEO HEALTH CHECK
            </span>
            <ul className="mt-3 space-y-2 text-cream-muted">
              <li className="flex items-center justify-between">
                <span>Sitemap XML tự động</span>
                <Link href="/sitemap.xml" target="_blank" className="font-mono text-chestnut hover:underline">
                  /sitemap.xml ↗
                </Link>
              </li>
              <li className="flex items-center justify-between">
                <span>Robots.txt</span>
                <Link href="/robots.txt" target="_blank" className="font-mono text-chestnut hover:underline">
                  /robots.txt ↗
                </Link>
              </li>
              <li className="flex items-center justify-between">
                <span>Schema LocalBusiness + FAQ</span>
                <span className="font-mono text-viewfinder">Active ✓</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
