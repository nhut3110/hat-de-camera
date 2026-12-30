"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  X,
} from "lucide-react";
import type { Booking, BookingAddon, Camera, SiteSettings } from "@/types/database";
import {
  calcRentalDays,
  calcRentalPrice,
  checkCameraAvailability,
  formatVND,
} from "@/lib/utils";

export interface BookingPrefill {
  cameraId?: string;
  startDate?: string;
  endDate?: string;
  addons?: string[];
}

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  prefill?: BookingPrefill;
  cameras: Camera[];
  bookings: Booking[];
  addons: BookingAddon[];
  settings: SiteSettings;
}

function getOffsetIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function BookingModal({
  open,
  onClose,
  prefill,
  cameras,
  bookings,
  addons,
  settings,
}: BookingModalProps) {
  const [cameraId, setCameraId] = useState(prefill?.cameraId || cameras[0]?.id || "");
  const [startDate, setStartDate] = useState(prefill?.startDate || getOffsetIso(1));
  const [endDate, setEndDate] = useState(prefill?.endDate || getOffsetIso(2));
  const [pickupTime, setPickupTime] = useState("08:00");
  const [returnTime, setReturnTime] = useState("20:00");
  const [selectedAddons, setSelectedAddons] = useState<string[]>(prefill?.addons || []);
  const [deliveryMethod, setDeliveryMethod] = useState<"pickup" | "delivery">("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    booking_code: string;
    camera_name: string;
    start_date: string;
    end_date: string;
    total_price: number;
  } | null>(null);

  useEffect(() => {
    if (open) {
      setCameraId(prefill?.cameraId || cameras[0]?.id || "");
      setStartDate(prefill?.startDate || getOffsetIso(1));
      setEndDate(prefill?.endDate || getOffsetIso(2));
      setSelectedAddons(prefill?.addons || []);
      setError(null);
      setConfirmed(null);
    }
  }, [open, prefill, cameras]);

  const camera = cameras.find((c) => c.id === cameraId) || cameras[0];
  const days = calcRentalDays(startDate, endDate);

  const price = useMemo(() => {
    if (!camera) return { grandTotal: 0, baseTotal: 0, addonsTotal: 0 };
    return calcRentalPrice(camera, days, selectedAddons, addons);
  }, [camera, days, selectedAddons, addons]);

  const avail = useMemo(() => {
    if (!camera) return { available: true, remainingUnits: 1 };
    return checkCameraAvailability(camera, startDate, endDate, bookings);
  }, [camera, startDate, endDate, bookings]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!camera) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/public/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          camera_id: camera.id,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_zalo: customerPhone,
          start_date: startDate,
          end_date: endDate,
          pickup_time: pickupTime,
          return_time: returnTime,
          addons: selectedAddons,
          delivery_method: deliveryMethod,
          delivery_address: deliveryAddress,
          customer_note: customerNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể đặt lịch, vui lòng thử lại.");
      } else {
        setConfirmed(data.booking);
      }
    } catch {
      setError("Kết nối tạm gián đoạn. Bạn vui lòng thử lại hoặc nhắn Zalo shop.");
    } finally {
      setSubmitting(false);
    }
  };

  const zaloLink =
    settings.social_links.find((s) => s.platform === "zalo" && s.url)?.url ||
    `https://zalo.me/${settings.phone.replace(/\D/g, "")}`;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Đặt lịch thuê máy ảnh"
    >
      <div className="glass-panel relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[28px] p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-cream-muted transition hover:text-cream"
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        {confirmed ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-viewfinder/15 text-viewfinder">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <span className="mt-4 inline-block font-mono text-xs uppercase tracking-[0.2em] text-viewfinder">
              ĐÃ GHI NHẬN LỊCH ĐẶT MÁY
            </span>
            <h3 className="mt-2 text-2xl font-semibold text-cream">
              Mã đơn: {confirmed.booking_code}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-cream-muted">
              Hạt Dẻ Camera đã nhận yêu cầu thuê{" "}
              <strong className="text-cream">{confirmed.camera_name}</strong> (
              {confirmed.start_date} → {confirmed.end_date}). Shop sẽ liên hệ xác
              nhận trong ít phút!
            </p>

            <div className="mx-auto mt-6 max-w-md rounded-2xl border border-white/10 bg-black/40 p-4 text-left text-xs">
              <div className="flex justify-between py-1">
                <span className="text-cream-muted">Thiết bị</span>
                <span className="font-medium text-cream">{confirmed.camera_name}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-cream-muted">Lịch thuê</span>
                <span className="font-mono text-cream">
                  {confirmed.start_date} → {confirmed.end_date}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 mt-2">
                <span className="text-cream-muted">Tổng tạm tính</span>
                <span className="font-mono text-base font-semibold text-chestnut">
                  {formatVND(confirmed.total_price)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-chestnut px-6 py-3 text-sm font-semibold text-obsidian transition hover:bg-cream"
              >
                <MessageCircle className="h-4 w-4" />
                Nhắn Zalo xác nhận nhanh
              </a>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-white/15 px-6 py-3 text-sm text-cream transition hover:bg-white/[0.06]"
              >
                Quay lại trang chủ
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-chestnut">
                ĐẶT LỊCH TRỰC TUYẾN · {settings.shop_name}
              </span>
              <h3 className="mt-1 text-2xl font-semibold text-cream">
                Giữ lịch máy ảnh nhanh trong 30 giây
              </h3>
            </div>

            {error ? (
              <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-cream-muted">
                  Chọn thiết bị
                </label>
                <select
                  value={cameraId}
                  onChange={(e) => setCameraId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3.5 py-2.5 text-sm text-cream outline-none focus:border-chestnut"
                >
                  {cameras.map((cam) => (
                    <option key={cam.id} value={cam.id}>
                      {cam.name} — {formatVND(cam.pricing.daily)}/ngày
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-cream-muted">
                  Ngày nhận máy
                </label>
                <input
                  type="date"
                  required
                  min={getOffsetIso(0)}
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (e.target.value > endDate) setEndDate(e.target.value);
                  }}
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3.5 py-2.5 font-mono text-sm text-cream outline-none focus:border-chestnut"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-cream-muted">
                  Ngày trả máy
                </label>
                <input
                  type="date"
                  required
                  min={startDate}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3.5 py-2.5 font-mono text-sm text-cream outline-none focus:border-chestnut"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-cream-muted">
                  Giờ dự kiến nhận (06:00–22:30)
                </label>
                <input
                  type="time"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3.5 py-2.5 font-mono text-sm text-cream outline-none focus:border-chestnut"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-cream-muted">
                  Giờ dự kiến trả
                </label>
                <input
                  type="time"
                  value={returnTime}
                  onChange={(e) => setReturnTime(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3.5 py-2.5 font-mono text-sm text-cream outline-none focus:border-chestnut"
                />
              </div>
            </div>

            {!avail.available ? (
              <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 px-3.5 py-2.5 text-xs text-amber-200">
                Lưu ý: {camera?.name} đã có lịch trong khung ngày này. Vui lòng đổi ngày khác hoặc nhắn Zalo {settings.phone_display} để shop kiểm tra suất linh hoạt!
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-cream-muted">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3.5 py-2.5 text-sm text-cream outline-none focus:border-chestnut"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-cream-muted">
                  Số điện thoại / Zalo *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="0911 xxx xxx"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3.5 py-2.5 font-mono text-sm text-cream outline-none focus:border-chestnut"
                />
              </div>
            </div>

            {/* Delivery Choice */}
            <div>
              <span className="block text-xs font-medium text-cream-muted">
                Hình thức nhận máy
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("pickup")}
                  className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                    deliveryMethod === "pickup"
                      ? "border-chestnut bg-chestnut/15 text-cream"
                      : "border-white/10 bg-white/[0.02] text-cream-muted"
                  }`}
                >
                  <strong className="block">Nhận tại tiệm (Miễn phí)</strong>
                  <span className="mt-0.5 block opacity-80">
                    Đ. Phạm Văn Nghị, Thanh Khê
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("delivery")}
                  className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                    deliveryMethod === "delivery"
                      ? "border-chestnut bg-chestnut/15 text-cream"
                      : "border-white/10 bg-white/[0.02] text-cream-muted"
                  }`}
                >
                  <strong className="block">Giao tận khách sạn</strong>
                  <span className="mt-0.5 block opacity-80">
                    Nội thành Đà Nẵng
                  </span>
                </button>
              </div>
              {deliveryMethod === "delivery" ? (
                <div className="relative mt-2.5">
                  <MapPin className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-chestnut" />
                  <input
                    type="text"
                    placeholder="Tên khách sạn / địa chỉ giao tại Đà Nẵng"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#120F0C] py-2.5 pr-3.5 pl-9 text-sm text-cream outline-none focus:border-chestnut"
                  />
                </div>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-cream-muted">
                Ghi chú thêm (công thức màu film, cần lens/phụ kiện gì...)
              </label>
              <textarea
                rows={2}
                placeholder="VD: Mình lần đầu dùng máy, nhờ shop cài sẵn màu film chụp Hội An..."
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3.5 py-2 text-sm text-cream outline-none focus:border-chestnut"
              />
            </div>

            {/* Footer Price & Submit */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
              <div>
                <span className="block font-mono text-[11px] text-cream-muted">
                  Tạm tính ({days} ngày)
                </span>
                <span className="font-mono text-xl font-semibold text-chestnut">
                  {formatVND(price.grandTotal)}
                </span>
              </div>
              <button
                type="submit"
                disabled={submitting || !avail.available}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cream px-6 py-3 text-sm font-semibold text-obsidian transition hover:bg-chestnut disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CalendarCheck className="h-4 w-4" />
                )}
                {submitting ? "Đang giữ lịch..." : "Xác nhận đặt lịch"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
