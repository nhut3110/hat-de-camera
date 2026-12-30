"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Plus,
  Sparkles,
} from "lucide-react";
import type { Booking, BookingAddon, Camera } from "@/types/database";
import {
  calcRentalDays,
  calcRentalPrice,
  checkCameraAvailability,
  formatCompactVND,
  formatVND,
} from "@/lib/utils";

interface PriceCalculatorProps {
  cameras: Camera[];
  bookings: Booking[];
  addons: BookingAddon[];
  depositPolicySummary: string;
  onProceedBooking: (prefill: {
    cameraId: string;
    startDate: string;
    endDate: string;
    addons: string[];
  }) => void;
}

function addDaysIso(baseIso: string, addDays: number): string {
  const [y, m, d] = baseIso.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + addDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function PriceCalculator({
  cameras,
  bookings,
  addons,
  depositPolicySummary,
  onProceedBooking,
}: PriceCalculatorProps) {
  const defaultStart = useMemo(() => addDaysIso(todayIso(), 1), []);
  const [cameraId, setCameraId] = useState(cameras[0]?.id || "");
  const [startDate, setStartDate] = useState(defaultStart);
  const [days, setDays] = useState(2);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const selectedCamera =
    cameras.find((c) => c.id === cameraId) || cameras[0] || null;
  const endDate = useMemo(() => addDaysIso(startDate, days - 1), [startDate, days]);

  const price = useMemo(() => {
    if (!selectedCamera) {
      return {
        baseTotal: 0,
        dailyRateApplied: 0,
        discountPercent: 0,
        addonsTotal: 0,
        grandTotal: 0,
      };
    }
    return calcRentalPrice(selectedCamera, days, selectedAddons, addons);
  }, [selectedCamera, days, selectedAddons, addons]);

  const availability = useMemo(() => {
    if (!selectedCamera) return null;
    return checkCameraAvailability(selectedCamera, startDate, endDate, bookings);
  }, [selectedCamera, startDate, endDate, bookings]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  if (!selectedCamera) return null;

  // Radial gauge arc progress (Dockring Pacing Rings nod!)
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.min(1, days / 7);
  const dashOffset = circumference * (1 - progressRatio);

  return (
    <section id="tinh-gia" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
            TÍNH GIÁ & KIỂM TRA LỊCH TRỐNG TỨC THÌ
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-cream sm:text-5xl">
            Chủ động ngân sách,{" "}
            <span className="font-serif font-normal italic text-chestnut">
              rõ lịch từng ngày.
            </span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-cream-muted sm:text-base">
            Chọn máy, kéo số ngày đi Đà Nẵng và kiểm tra tình trạng trống máy theo
            thời gian thực. Thuê càng dài, giá mỗi ngày càng hạt dẻ.
          </p>
        </div>

        <div className="glass-panel mt-12 grid gap-8 rounded-[30px] p-6 sm:p-8 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="space-y-6 lg:col-span-7">
            {/* Step 1: Choose Camera */}
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-cream-muted">
                01 · Chọn dòng máy
              </label>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {cameras.map((cam) => {
                  const active = cam.id === selectedCamera.id;
                  return (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => setCameraId(cam.id)}
                      className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition ${
                        active
                          ? "border-chestnut bg-chestnut/15 text-cream"
                          : "border-white/[0.08] bg-white/[0.025] text-cream-muted hover:border-white/20"
                      }`}
                    >
                      <img
                        src={cam.cover_image}
                        alt={cam.name}
                        className="h-11 w-11 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-cream">
                          {cam.name}
                        </span>
                        <span className="block font-mono text-[11px] text-chestnut">
                          {formatCompactVND(cam.pricing.daily)}/ngày
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Date & Slider */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="calc-start-date"
                  className="block font-mono text-xs uppercase tracking-wider text-cream-muted"
                >
                  02 · Ngày nhận máy
                </label>
                <div className="relative mt-2">
                  <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-chestnut" />
                  <input
                    id="calc-start-date"
                    type="date"
                    min={todayIso()}
                    value={startDate}
                    onChange={(e) => {
                      if (e.target.value) setStartDate(e.target.value);
                    }}
                    className="w-full rounded-2xl border border-white/12 bg-black/40 py-3 pr-4 pl-10 font-mono text-sm text-cream outline-none focus:border-chestnut"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="calc-end-date"
                  className="block font-mono text-xs uppercase tracking-wider text-cream-muted"
                >
                  Ngày trả máy ({days} ngày)
                </label>
                <div className="relative mt-2">
                  <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cream-muted" />
                  <input
                    id="calc-end-date"
                    type="date"
                    min={startDate}
                    value={endDate}
                    onChange={(e) => {
                      if (e.target.value && e.target.value >= startDate) {
                        setDays(
                          Math.min(14, calcRentalDays(startDate, e.target.value))
                        );
                      }
                    }}
                    className="w-full rounded-2xl border border-white/12 bg-black/40 py-3 pr-4 pl-10 font-mono text-sm text-cream outline-none focus:border-chestnut"
                  />
                </div>
              </div>
            </div>

            {/* Interactive Days Slider */}
            <div className="rounded-2xl border border-white/[0.08] bg-black/30 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium text-cream">
                  Kéo chọn nhanh số ngày thuê
                </span>
                <span className="font-mono text-sm font-semibold text-chestnut">
                  {days} ngày{" "}
                  {price.discountPercent > 0 ? (
                    <span className="ml-1.5 rounded-full bg-viewfinder/15 px-2 py-0.5 text-[11px] text-viewfinder">
                      Giảm {price.discountPercent}%
                    </span>
                  ) : null}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={14}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="camera-slider w-full"
                aria-label="Số ngày thuê"
              />
              <div className="mt-2 flex justify-between font-mono text-[10px] text-cream-muted/70">
                <span>1 ngày</span>
                <span>2–3 ngày (ưu đãi)</span>
                <span>7 ngày (giá tuần)</span>
                <span>14 ngày</span>
              </div>
            </div>

            {/* Step 3: Optional Add-ons */}
            {addons.length > 0 ? (
              <div>
                <span className="block font-mono text-xs uppercase tracking-wider text-cream-muted">
                  03 · Phụ kiện & Giao nhận thêm (tuỳ chọn)
                </span>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {addons.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-left text-xs transition ${
                          checked
                            ? "border-viewfinder/50 bg-viewfinder/10 text-cream"
                            : "border-white/[0.08] bg-white/[0.02] text-cream-muted hover:border-white/20"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              checked
                                ? "border-viewfinder bg-viewfinder text-obsidian"
                                : "border-white/25"
                            }`}
                          >
                            {checked ? (
                              <Plus className="h-3 w-3 rotate-45" />
                            ) : (
                              <Plus className="h-3 w-3" />
                            )}
                          </span>
                          <span>{addon.name}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-chestnut">
                          +{formatCompactVND(addon.price_per_day)}
                          {addon.flat_fee ? "" : "/ng"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          {/* Right Live Radial Gauge & Booking Summary — Dockring Pacing Card style */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#0D0B09]/90 p-6 lg:col-span-5">
            <div>
              {/* Live Availability Status */}
              <div
                className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-xs ${
                  availability?.available
                    ? "border-viewfinder/30 bg-viewfinder/[0.08] text-viewfinder"
                    : "border-rose-400/35 bg-rose-500/10 text-rose-300"
                }`}
              >
                {availability?.available ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <div>
                  <strong className="block font-semibold">
                    {availability?.available
                      ? `Trống lịch! Còn ${availability.remainingUnits} bộ ${selectedCamera.name}`
                      : `${selectedCamera.name} đã kín trong khoảng ngày này`}
                  </strong>
                  <span className="mt-0.5 block opacity-85">
                    {startDate} → {endDate} ({days} ngày)
                  </span>
                </div>
              </div>

              {/* Radial Gauge + Price */}
              <div className="my-6 flex items-center gap-5">
                <div className="relative h-32 w-32 shrink-0">
                  <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140">
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      stroke="rgba(255,240,220,0.08)"
                      strokeWidth="9"
                      fill="none"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      stroke={availability?.available ? "#E89B4F" : "#FB7185"}
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      fill="none"
                      className="transition-all duration-300"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono text-2xl font-semibold text-cream">
                      {days}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-cream-muted">
                      Ngày thuê
                    </span>
                  </div>
                </div>

                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-cream-muted">
                    Tổng dự kiến
                  </span>
                  <div className="mt-1 font-mono text-3xl font-semibold tracking-tight text-cream">
                    {formatVND(price.grandTotal)}
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-xs text-chestnut">
                    <Sparkles className="h-3.5 w-3.5" />
                    Chỉ {formatVND(price.dailyRateApplied)}/ngày tiền máy
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-2 border-t border-white/[0.08] pt-4 text-xs">
                <div className="flex justify-between text-cream-muted">
                  <span>
                    {selectedCamera.name} × {days} ngày
                  </span>
                  <span className="font-mono text-cream">
                    {formatVND(price.baseTotal)}
                  </span>
                </div>
                {price.addonsTotal > 0 ? (
                  <div className="flex justify-between text-cream-muted">
                    <span>Phụ kiện / giao nhận ({selectedAddons.length})</span>
                    <span className="font-mono text-cream">
                      +{formatVND(price.addonsTotal)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between text-cream-muted">
                  <span>Pin dự phòng + Thẻ nhớ + Đầu đọc</span>
                  <span className="font-mono text-viewfinder">Miễn phí</span>
                </div>
                <div className="flex justify-between text-cream-muted">
                  <span>Cọc tham khảo (hoàn khi trả)</span>
                  <span className="font-mono text-cream">
                    {formatVND(selectedCamera.deposit_amount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                disabled={!availability?.available}
                onClick={() =>
                  onProceedBooking({
                    cameraId: selectedCamera.id,
                    startDate,
                    endDate,
                    addons: selectedAddons,
                  })
                }
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-cream py-3.5 text-sm font-semibold text-obsidian transition hover:bg-chestnut disabled:cursor-not-allowed disabled:opacity-45"
              >
                <CalendarCheck className="h-4 w-4" />
                {availability?.available
                  ? "Chốt giữ lịch với cấu hình này"
                  : "Hãy chọn ngày khác còn trống"}
              </button>
              <p className="text-[11px] leading-relaxed text-cream-muted/80">
                {depositPolicySummary}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
