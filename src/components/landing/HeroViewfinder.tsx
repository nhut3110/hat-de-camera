"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Sparkles,
} from "lucide-react";
import type { Booking, Camera, HeroContent, SiteSettings } from "@/types/database";
import { checkCameraAvailability, formatCompactVND, formatVND } from "@/lib/utils";

interface HeroViewfinderProps {
  hero: HeroContent;
  cameras: Camera[];
  bookings: Booking[];
  settings: SiteSettings;
  onBookCamera: (cameraId?: string) => void;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function HeroViewfinder({
  hero,
  cameras,
  bookings,
  settings,
  onBookCamera,
}: HeroViewfinderProps) {
  const [activeKey, setActiveKey] = useState<string>("all");
  const today = getTodayIso();

  const selectedCamera =
    activeKey === "all" ? null : cameras.find((c) => c.id === activeKey) || null;

  const activeImage = selectedCamera?.cover_image || "/images/hero-showcase.jpg";
  const activeExif =
    selectedCamera?.highlight_exif ||
    `${cameras.length} DÒNG MÁY CHỦ LỰC · ĐÀ NẴNG`;

  const todayAvail = selectedCamera
    ? checkCameraAvailability(selectedCamera, today, today, bookings)
    : null;

  return (
    <section className="hero-ambient relative overflow-hidden pt-7 pb-18 sm:pt-10 sm:pb-24">
      <div className="film-grain pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Live Status Pill — Dockring signature */}
        <div className="flex justify-center">
          <a
            href="#tinh-gia"
            className="glass-pill group inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-xs sm:text-sm text-cream/90 transition hover:border-chestnut/40"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-viewfinder opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-viewfinder" />
            </span>
            <span>{hero.announcement_badge}</span>
            <span className="hidden items-center gap-1 font-medium text-chestnut sm:inline-flex">
              {hero.announcement_link_text}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        </div>

        {/* Two-Tone Mixed Display Heading (Sans + Italic Serif) */}
        <div className="mx-auto mt-5 max-w-4xl text-center">
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-cream sm:text-5xl lg:text-[4rem]">
            <span>{hero.headline_prefix} </span>
            <span className="font-serif font-normal italic text-chestnut">
              {hero.headline_italic}
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-cream-muted sm:text-base">
            {hero.subtitle}
          </p>

          {/* Dual Pill CTAs */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onBookCamera(selectedCamera?.id || cameras[0]?.id)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cream px-6 py-3 text-sm font-semibold text-obsidian shadow-[0_12px_36px_-10px_rgba(245,239,230,0.45)] transition hover:bg-chestnut hover:text-obsidian sm:text-[0.95rem]"
            >
              <CalendarCheck className="h-4 w-4" />
              {hero.primary_cta_label}
            </button>
            <a
              href="#kho-may"
              className="glass-pill inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-cream transition hover:border-chestnut/40 hover:bg-white/[0.06] sm:text-[0.95rem]"
            >
              <ArrowDown className="h-4 w-4 text-chestnut" />
              {hero.secondary_cta_label}
            </a>
          </div>
        </div>

        {/* Interactive Camera Viewfinder Stage — Dockring × Fragma UI Hero Hook */}
        <div className="mx-auto mt-8 max-w-5xl sm:mt-10">
          <div className="glass-panel relative overflow-hidden rounded-[28px] p-3 sm:p-4">
            {/* Top Viewfinder HUD Bar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.07] bg-black/40 px-4 py-2.5">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-viewfinder">
                  <span className="h-2 w-2 rounded-full bg-viewfinder" />
                  REC · SẴN SÀNG
                </span>
                <span className="hidden h-3 w-px bg-white/10 sm:block" />
                <span className="hidden font-mono text-[11px] tracking-wider text-cream-muted sm:inline">
                  {activeExif}
                </span>
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px] text-cream-muted">
                <MapPin className="h-3.5 w-3.5 text-chestnut" />
                <span>{settings.district_city}</span>
                <span className="hidden text-white/25 sm:inline">·</span>
                <span className="hidden text-chestnut sm:inline">
                  {settings.google_rating.toFixed(1)}★ Google
                </span>
              </div>
            </div>

            {/* Interactive Viewfinder Screen */}
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#0D0B09] sm:aspect-[16/9]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeKey}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <img
                    src={activeImage}
                    alt={
                      selectedCamera
                        ? `Cho thuê ${selectedCamera.name} tại Hạt Dẻ Camera Đà Nẵng`
                        : "Bộ 3 máy ảnh cho thuê Fujifilm X-T3, Canon EOS R50 và DJI Pocket 4 tại Hạt Dẻ Camera Đà Nẵng"
                    }
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090807] via-[#090807]/20 to-transparent" />
                </motion.div>
              </AnimatePresence>

              {/* Subtle Viewfinder Corner Brackets */}
              <div className="pointer-events-none absolute inset-4 sm:inset-6">
                <span className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-chestnut/60" />
                <span className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-chestnut/60" />
                <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-chestnut/60" />
                <span className="absolute right-0 bottom-0 h-5 w-5 border-r-2 border-b-2 border-chestnut/60" />
              </div>

              {/* Floating Live Glass Telemetry Card (Bottom Left + Right) */}
              <div className="absolute inset-x-4 bottom-4 flex flex-col gap-3 sm:inset-x-6 sm:bottom-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-md rounded-2xl border border-white/12 bg-[#110E0B]/85 p-3.5 backdrop-blur-xl sm:p-4">
                  {selectedCamera ? (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-chestnut">
                          {selectedCamera.brand}
                        </span>
                        <span className="text-white/25">·</span>
                        <span
                          className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                            todayAvail?.available
                              ? "text-viewfinder"
                              : "text-amber-300"
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {todayAvail?.available
                            ? "Trống lịch hôm nay"
                            : "Đang có khách hôm nay · Nhận đặt ngày tới"}
                        </span>
                      </div>
                      <h2 className="mt-1 text-lg font-semibold text-cream sm:text-xl">
                        {selectedCamera.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-cream-muted sm:text-sm">
                        {selectedCamera.tagline}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-chestnut">
                        <Sparkles className="h-3 w-3" />
                        BỘ 3 CHỦ LỰC TẠI HẠT DẺ CAMERA
                      </div>
                      <h2 className="mt-1 text-lg font-semibold text-cream sm:text-xl">
                        Fujifilm X-T3 · Canon EOS R50 · DJI Pocket 4
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-cream-muted sm:text-sm">
                        Chạm từng dòng máy bên dưới để xem cận cảnh studio, thông số EXIF & giữ lịch ngay.
                      </p>
                    </>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#110E0B]/85 px-4 py-3 backdrop-blur-xl sm:flex-col sm:items-end sm:gap-2">
                  <div className="text-left sm:text-right">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-cream-muted">
                      {selectedCamera ? "Giá thuê / ngày" : "Giá thuê chỉ từ"}
                    </span>
                    <span className="font-mono text-lg font-semibold text-chestnut sm:text-xl">
                      {selectedCamera
                        ? formatVND(selectedCamera.pricing.daily)
                        : formatVND(
                            Math.min(
                              ...cameras.map((c) => c.pricing.half_day || 150000)
                            )
                          )}
                      <span className="text-xs font-normal text-cream-muted">
                        {selectedCamera ? " / ngày" : " / buổi"}
                      </span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onBookCamera(selectedCamera?.id || cameras[0]?.id)
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-chestnut px-4 py-2 text-xs font-semibold text-obsidian transition hover:bg-cream"
                  >
                    Giữ máy ngay
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Interactive Camera Switcher Tabs */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveKey("all")}
                  className={`cursor-pointer rounded-full px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                    activeKey === "all"
                      ? "bg-cream text-obsidian shadow"
                      : "bg-white/[0.04] text-cream-muted hover:bg-white/[0.08] hover:text-cream"
                  }`}
                >
                  Toàn cảnh ({cameras.length})
                </button>
                {cameras.map((cam) => {
                  const isActive = activeKey === cam.id;
                  return (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => setActiveKey(cam.id)}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                        isActive
                          ? "bg-chestnut text-obsidian shadow"
                          : "bg-white/[0.04] text-cream-muted hover:bg-white/[0.08] hover:text-cream"
                      }`}
                    >
                      <span>{cam.name}</span>
                      <span
                        className={`font-mono text-[11px] ${
                          isActive ? "text-obsidian/80" : "text-chestnut"
                        }`}
                      >
                        {formatCompactVND(cam.pricing.daily)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <span className="hidden font-mono text-[11px] text-cream-muted/70 lg:inline">
                KÈM 2 PIN · THẺ NHỚ · ĐẦU ĐỌC CHUYỂN ẢNH IPHONE
              </span>
            </div>
          </div>

          {/* Trust Telemetry Strip */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {hero.trust_stats.map((stat, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3.5 text-center backdrop-blur-sm"
              >
                <div className="font-mono text-base font-semibold text-cream sm:text-lg">
                  {stat.value}
                </div>
                <div className="mt-0.5 text-xs text-cream-muted">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
