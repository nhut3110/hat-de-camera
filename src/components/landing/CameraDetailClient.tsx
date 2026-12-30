"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  CheckCircle2,
  Package,
  Phone,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import type { Booking, BookingAddon, Camera, SiteSettings } from "@/types/database";
import {
  checkCameraAvailability,
  formatCompactVND,
  formatVND,
  getCategoryLabel,
} from "@/lib/utils";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { BookingModal } from "./BookingModal";

interface CameraDetailClientProps {
  camera: Camera;
  allCameras: Camera[];
  bookings: Booking[];
  addons: BookingAddon[];
  settings: SiteSettings;
}

function getNext14Days() {
  const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const base = new Date();
  return Array.from({ length: 14 }, (_, idx) => {
    const d = new Date(base);
    d.setDate(base.getDate() + idx);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return {
      iso: `${y}-${m}-${day}`,
      dayLabel: idx === 0 ? "Nay" : days[d.getDay()],
      shortDate: `${day}/${m}`,
    };
  });
}

export function CameraDetailClient({
  camera,
  allCameras,
  bookings,
  addons,
  settings,
}: CameraDetailClientProps) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedStart, setSelectedStart] = useState<string | undefined>(
    undefined
  );
  const gallery =
    camera.gallery.length > 0 ? camera.gallery : [camera.cover_image];
  const [activePhoto, setActivePhoto] = useState(gallery[0]);
  const next14 = getNext14Days();

  const otherCameras = allCameras.filter((c) => c.id !== camera.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-obsidian text-cream">
      <Navbar
        settings={settings}
        onOpenBooking={() => {
          setSelectedStart(undefined);
          setBookingOpen(true);
        }}
      />

      <main className="hero-ambient py-10 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-cream-muted">
            <Link
              href="/may-anh"
              className="inline-flex items-center gap-1.5 transition hover:text-chestnut"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kho máy ảnh
            </Link>
            <span>/</span>
            <span className="text-cream">{camera.name}</span>
          </div>

          {/* Main Product Split */}
          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            {/* Left Gallery */}
            <div className="space-y-4 lg:col-span-6">
              <div className="glass-panel overflow-hidden rounded-[28px] p-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#0D0B09]">
                  <img
                    src={activePhoto}
                    alt={`Cho thuê ${camera.name} Đà Nẵng`}
                    className="h-full w-full object-cover"
                  />
                  {camera.highlight_exif ? (
                    <span className="absolute right-3 bottom-3 rounded-lg border border-white/10 bg-black/75 px-3 py-1 font-mono text-xs text-chestnut backdrop-blur-md">
                      {camera.highlight_exif}
                    </span>
                  ) : null}
                </div>
                {gallery.length > 1 ? (
                  <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                    {gallery.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActivePhoto(img)}
                        className={`h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl border transition ${
                          activePhoto === img
                            ? "border-chestnut"
                            : "border-white/10 opacity-65 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`${camera.name} góc ${i + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* 14-Day Live Availability Calendar */}
              <div className="glass-panel rounded-3xl p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-cream-muted">
                    Lịch trống 14 ngày tới
                  </span>
                  <div className="flex items-center gap-3 font-mono text-[10px] text-cream-muted">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-viewfinder" />
                      Trống (bấm để đặt)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-rose-400" />
                      Kín lịch
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {next14.map((d) => {
                    const avail = checkCameraAvailability(
                      camera,
                      d.iso,
                      d.iso,
                      bookings
                    );
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        disabled={!avail.available}
                        onClick={() => {
                          setSelectedStart(d.iso);
                          setBookingOpen(true);
                        }}
                        className={`flex flex-col items-center rounded-xl border py-2.5 font-mono text-[10px] transition ${
                          avail.available
                            ? "cursor-pointer border-viewfinder/25 bg-viewfinder/[0.08] text-cream hover:border-viewfinder"
                            : "cursor-not-allowed border-rose-500/20 bg-rose-500/[0.08] text-rose-300/65"
                        }`}
                      >
                        <span className="opacity-70">{d.dayLabel}</span>
                        <span className="mt-0.5 font-semibold">
                          {d.shortDate}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Specs & Booking CTA */}
            <div className="space-y-6 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-chestnut/30 bg-chestnut/10 px-3 py-1 font-mono text-xs text-chestnut">
                    {camera.brand} · {getCategoryLabel(camera.category)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-viewfinder/30 bg-viewfinder/10 px-3 py-1 font-mono text-xs text-viewfinder">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {camera.status === "available"
                      ? `Sẵn sàng (${camera.quantity} bộ)`
                      : "Đang bảo dưỡng"}
                  </span>
                </div>

                <h1 className="mt-4 text-3xl font-semibold tracking-tight text-cream sm:text-5xl">
                  Cho thuê {camera.name}{" "}
                  <span className="font-serif font-normal italic text-chestnut">
                    Đà Nẵng.
                  </span>
                </h1>
                <p className="mt-3 text-base font-medium text-chestnut">
                  {camera.tagline}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-cream-muted sm:text-base">
                  {camera.description}
                </p>
              </div>

              {/* Pricing Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="glass-panel rounded-2xl p-3.5">
                  <span className="block text-[11px] text-cream-muted">
                    Theo buổi (4–6h)
                  </span>
                  <span className="mt-1 block font-mono text-lg font-semibold text-cream">
                    {formatCompactVND(camera.pricing.half_day)}
                  </span>
                </div>
                <div className="rounded-2xl border border-chestnut/55 bg-chestnut/15 p-3.5">
                  <span className="block text-[11px] text-chestnut">
                    1 ngày (24h)
                  </span>
                  <span className="mt-1 block font-mono text-lg font-semibold text-cream">
                    {formatCompactVND(camera.pricing.daily)}
                  </span>
                </div>
                <div className="glass-panel rounded-2xl p-3.5">
                  <span className="block text-[11px] text-cream-muted">
                    Từ 2–3 ngày
                  </span>
                  <span className="mt-1 block font-mono text-lg font-semibold text-viewfinder">
                    {formatCompactVND(camera.pricing.two_days)}/ng
                  </span>
                </div>
                <div className="glass-panel rounded-2xl p-3.5">
                  <span className="block text-[11px] text-cream-muted">
                    Trọn tuần (7ng)
                  </span>
                  <span className="mt-1 block font-mono text-lg font-semibold text-cream">
                    {formatCompactVND(camera.pricing.weekly)}
                  </span>
                </div>
              </div>

              {/* Deposit & CTA */}
              <div className="glass-panel rounded-3xl p-5">
                <div className="flex items-start gap-3 text-xs text-cream-muted">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-viewfinder" />
                  <div>
                    <strong className="text-cream">Thủ tục cọc: </strong>
                    {camera.deposit_info} (Cọc tham khảo:{" "}
                    <span className="font-mono text-chestnut">
                      {formatVND(camera.deposit_amount)}
                    </span>
                    )
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStart(undefined);
                      setBookingOpen(true);
                    }}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-cream px-6 py-3.5 text-sm font-semibold text-obsidian transition hover:bg-chestnut"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    Đặt lịch giữ {camera.name}
                  </button>
                  <a
                    href={`tel:${settings.phone}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-3.5 font-mono text-xs text-cream transition hover:border-chestnut/50"
                  >
                    <Phone className="h-4 w-4 text-chestnut" />
                    {settings.phone_display}
                  </a>
                </div>
              </div>

              {/* Specs */}
              <div className="glass-panel rounded-3xl p-5">
                <h2 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-chestnut">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Thông số kỹ thuật nổi bật
                </h2>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {camera.specs.map((spec, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-white/[0.06] bg-black/30 px-3.5 py-2.5"
                    >
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-cream-muted">
                        {spec.label}
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-cream">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Accessories */}
              <div className="glass-panel rounded-3xl p-5">
                <h2 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-viewfinder">
                  <Package className="h-3.5 w-3.5" />
                  Phụ kiện tặng kèm sẵn trong bộ thuê
                </h2>
                <ul className="mt-3.5 grid gap-2 sm:grid-cols-2">
                  {camera.included_accessories.map((acc, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-cream/90"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-viewfinder" />
                      <span>{acc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Other Cameras */}
          {otherCameras.length > 0 ? (
            <section className="mt-20 border-t border-white/[0.07] pt-12">
              <h2 className="text-xl font-semibold text-cream">
                Thiết bị khác tại {settings.shop_name}
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {otherCameras.map((other) => (
                  <Link
                    key={other.id}
                    href={`/may-anh/${other.slug}`}
                    className="glass-panel group flex items-center gap-4 rounded-2xl p-3.5 transition hover:border-chestnut/45"
                  >
                    <img
                      src={other.cover_image}
                      alt={other.name}
                      className="h-20 w-24 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-cream group-hover:text-chestnut">
                        {other.name}
                      </span>
                      <span className="mt-1 block font-mono text-xs text-chestnut">
                        {formatVND(other.pricing.daily)}/ngày
                      </span>
                      <span className="mt-1 block line-clamp-1 text-xs text-cream-muted">
                        {other.tagline}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </main>

      <Footer settings={settings} showCta={false} />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        prefill={{
          cameraId: camera.id,
          startDate: selectedStart,
          endDate: selectedStart,
        }}
        cameras={allCameras}
        bookings={bookings}
        addons={addons}
        settings={settings}
      />
    </div>
  );
}
