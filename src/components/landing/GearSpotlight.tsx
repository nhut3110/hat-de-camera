"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Package,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import type { Booking, Camera, LandingContent } from "@/types/database";
import {
  checkCameraAvailability,
  formatCompactVND,
  formatVND,
  getCategoryLabel,
} from "@/lib/utils";

interface GearSpotlightProps {
  content: LandingContent;
  cameras: Camera[];
  bookings: Booking[];
  onBookCamera: (cameraId: string) => void;
}

function getNextDays(count: number): { iso: string; dayLabel: string; numLabel: string }[] {
  const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const list: { iso: string; dayLabel: string; numLabel: string }[] = [];
  const base = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    list.push({
      iso: `${y}-${m}-${day}`,
      dayLabel: i === 0 ? "Nay" : days[d.getDay()],
      numLabel: `${day}/${m}`,
    });
  }
  return list;
}

export function GearSpotlight({
  content,
  cameras,
  bookings,
  onBookCamera,
}: GearSpotlightProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(0, cameras.length - 1));
  const current = cameras[safeIndex];
  const next10Days = getNextDays(10);

  if (!current) return null;

  const totalLabel = String(cameras.length).padStart(2, "0");
  const currentLabel = String(safeIndex + 1).padStart(2, "0");

  return (
    <section
      id="kho-may"
      className="danang-twilight-backdrop relative scroll-mt-20 border-y border-white/[0.06] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
              {content.spotlight_eyebrow}
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-cream sm:text-5xl">
              {content.spotlight_heading_prefix}{" "}
              <span className="font-serif font-normal italic text-chestnut">
                {content.spotlight_heading_italic}
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-cream-muted sm:text-base">
              {content.spotlight_subtitle}
            </p>
          </div>

          {/* Dockring 01/03 Tour Stepper + Fragma Print Carousel Controls */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm tracking-widest text-cream-muted">
              <strong className="text-cream">{currentLabel}</strong> / {totalLabel}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((i) => (i - 1 + cameras.length) % cameras.length)
                }
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-cream transition hover:border-chestnut/50 hover:bg-chestnut/15"
                aria-label="Máy trước"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((i) => (i + 1) % cameras.length)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-cream transition hover:border-chestnut/50 hover:bg-chestnut/15"
                aria-label="Máy tiếp theo"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Camera Index Pills (scales cleanly as admin adds more cameras) */}
        <div className="mt-8 flex flex-wrap gap-2">
          {cameras.map((cam, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={cam.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-2.5 text-left transition ${
                  active
                    ? "border-chestnut/60 bg-chestnut/15 text-cream shadow-[0_0_24px_-8px_rgba(232,155,79,0.5)]"
                    : "border-white/[0.08] bg-white/[0.025] text-cream-muted hover:border-white/20 hover:text-cream"
                }`}
              >
                <span
                  className={`font-mono text-xs ${
                    active ? "text-chestnut" : "text-cream-muted/60"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div>
                  <span className="block text-sm font-medium">{cam.name}</span>
                  <span className="block font-mono text-[11px] text-cream-muted">
                    {formatCompactVND(cam.pricing.daily)}/ngày ·{" "}
                    {getCategoryLabel(cam.category)}
                  </span>
                </div>
              </button>
            );
          })}
          <Link
            href="/may-anh"
            className="flex items-center gap-2 rounded-2xl border border-dashed border-white/15 px-4 py-2.5 text-xs font-medium text-cream-muted transition hover:border-chestnut/50 hover:text-chestnut"
          >
            <Plus className="h-3.5 w-3.5" />
            Xem toàn bộ kho máy
          </Link>
        </div>

        {/* Spotlight Showcase Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="glass-panel mt-6 overflow-hidden rounded-[28px] p-5 sm:p-8"
          >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left: Studio Visual + 10-Day Transparent Availability Strip */}
              <div className="lg:col-span-6">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-[#0D0B09]">
                  <img
                    src={current.cover_image}
                    alt={`Cho thuê ${current.name} tại Đà Nẵng`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[11px] text-cream backdrop-blur-md">
                      {current.brand} · {getCategoryLabel(current.category)}
                    </span>
                    {current.status === "available" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-viewfinder/30 bg-black/70 px-3 py-1 font-mono text-[11px] text-viewfinder backdrop-blur-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-viewfinder" />
                        Sẵn sàng ({current.quantity} bộ)
                      </span>
                    ) : (
                      <span className="rounded-full border border-amber-400/30 bg-black/70 px-3 py-1 font-mono text-[11px] text-amber-300 backdrop-blur-md">
                        Đang bảo dưỡng
                      </span>
                    )}
                  </div>
                  {current.highlight_exif ? (
                    <div className="absolute right-3 bottom-3 rounded-lg border border-white/10 bg-black/75 px-2.5 py-1 font-mono text-[11px] tracking-wider text-chestnut backdrop-blur-md">
                      {current.highlight_exif}
                    </div>
                  ) : null}
                </div>

                {/* Live 10-Day Availability Calendar Strip */}
                <div className="mt-4 rounded-2xl border border-white/[0.08] bg-black/30 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-cream-muted">
                      Lịch trống 10 ngày tới — {current.name}
                    </span>
                    <div className="flex items-center gap-3 font-mono text-[10px] text-cream-muted">
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-viewfinder" />
                        Trống
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-rose-400/80" />
                        Đã kín
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                    {next10Days.map((d) => {
                      const avail = checkCameraAvailability(
                        current,
                        d.iso,
                        d.iso,
                        bookings
                      );
                      return (
                        <button
                          key={d.iso}
                          type="button"
                          onClick={() => onBookCamera(current.id)}
                          title={`${d.numLabel}: ${avail.available ? "Còn máy — Bấm để đặt" : "Đã có lịch thuê"}`}
                          className={`flex cursor-pointer flex-col items-center rounded-xl border py-2 font-mono text-[10px] transition ${
                            avail.available
                              ? "border-viewfinder/20 bg-viewfinder/[0.07] text-cream hover:border-viewfinder/60"
                              : "border-rose-500/20 bg-rose-500/[0.08] text-rose-300/70"
                          }`}
                        >
                          <span className="text-[9px] uppercase opacity-75">
                            {d.dayLabel}
                          </span>
                          <span className="mt-0.5 font-semibold">
                            {d.numLabel.split("/")[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Details, Pricing Tiers, EXIF Specs & Included Combo */}
              <div className="lg:col-span-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-2xl font-semibold text-cream sm:text-3xl">
                      {current.name}
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-chestnut">
                      {current.tagline}
                    </p>
                  </div>
                  <Link
                    href={`/may-anh/${current.slug}`}
                    className="inline-flex items-center gap-1 rounded-full border border-white/12 px-3.5 py-1.5 text-xs text-cream-muted transition hover:border-chestnut/50 hover:text-cream"
                  >
                    Trang chi tiết
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-cream-muted">
                  {current.description}
                </p>

                {/* Best For Tags */}
                {current.best_for.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {current.best_for.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-chestnut/25 bg-chestnut/[0.08] px-3 py-1 text-xs text-cream/90"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}

                {/* 4-Tier Pricing Matrix */}
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
                    <span className="block text-[11px] text-cream-muted">
                      Theo buổi
                    </span>
                    <span className="mt-1 block font-mono text-base font-semibold text-cream">
                      {formatCompactVND(current.pricing.half_day)}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-chestnut/45 bg-chestnut/12 p-3">
                    <span className="block text-[11px] text-chestnut">
                      1 ngày (24h)
                    </span>
                    <span className="mt-1 block font-mono text-base font-semibold text-cream">
                      {formatCompactVND(current.pricing.daily)}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
                    <span className="block text-[11px] text-cream-muted">
                      Từ 2–3 ngày
                    </span>
                    <span className="mt-1 block font-mono text-base font-semibold text-viewfinder">
                      {formatCompactVND(current.pricing.two_days)}/ng
                    </span>
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
                    <span className="block text-[11px] text-cream-muted">
                      Trọn tuần (7ng)
                    </span>
                    <span className="mt-1 block font-mono text-base font-semibold text-cream">
                      {formatCompactVND(current.pricing.weekly)}
                    </span>
                  </div>
                </div>

                {/* Specs Telemetry Grid */}
                <div className="mt-5">
                  <div className="mb-2.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-cream-muted">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-chestnut" />
                    Thông số nổi bật
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {current.specs.slice(0, 6).map((spec, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2"
                      >
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-cream-muted/75">
                          {spec.label}
                        </span>
                        <span className="mt-0.5 block text-xs font-medium text-cream">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Included Accessories */}
                <div className="mt-5">
                  <div className="mb-2.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-cream-muted">
                    <Package className="h-3.5 w-3.5 text-viewfinder" />
                    Combo bàn giao sẵn gồm
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {current.included_accessories.map((acc, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 text-xs text-cream/85"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-viewfinder" />
                        <span>{acc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-5">
                  <button
                    type="button"
                    onClick={() => onBookCamera(current.id)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cream px-6 py-3 text-sm font-semibold text-obsidian transition hover:bg-chestnut"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    Đặt lịch thuê {current.name}
                  </button>
                  <span className="text-xs text-cream-muted">
                    Cọc tham khảo:{" "}
                    <strong className="text-cream">
                      {formatVND(current.deposit_amount)}
                    </strong>{" "}
                    (hoặc linh hoạt giấy tờ)
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Quick Overview Grid of All Active Cameras (Extensible for Future Models!) */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cameras.map((cam, idx) => (
            <div
              key={cam.id}
              className="group glass-panel flex flex-col overflow-hidden rounded-3xl transition hover:border-chestnut/40"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#0D0B09]">
                <img
                  src={cam.cover_image}
                  alt={cam.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 rounded-full bg-black/70 px-2.5 py-1 font-mono text-[10px] text-chestnut backdrop-blur-md">
                  {String(idx + 1).padStart(2, "0")} · {cam.brand}
                </span>
                <span className="absolute right-3 bottom-3 rounded-full bg-black/75 px-3 py-1 font-mono text-xs font-semibold text-cream backdrop-blur-md">
                  {formatVND(cam.pricing.daily)}/ngày
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-semibold text-cream">{cam.name}</h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-cream-muted">
                  {cam.short_description}
                </p>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-4">
                  <Link
                    href={`/may-anh/${cam.slug}`}
                    className="text-xs font-medium text-cream-muted transition hover:text-chestnut"
                  >
                    Chi tiết & Thông số →
                  </Link>
                  <button
                    type="button"
                    onClick={() => onBookCamera(cam.id)}
                    className="cursor-pointer rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-cream transition hover:bg-chestnut hover:text-obsidian"
                  >
                    Đặt lịch
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
