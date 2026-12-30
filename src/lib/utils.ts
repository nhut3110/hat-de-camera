import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { differenceInCalendarDays, parseISO, isValid, format } from "date-fns";
import { vi } from "date-fns/locale";
import type { Booking, BookingAddon, Camera } from "@/types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + "đ";
}

export function formatCompactVND(amount: number): string {
  if (amount >= 1_000_000) {
    const m = amount / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(1)}tr`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}k`;
  }
  return `${amount}đ`;
}

export function slugifyVietnamese(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function calcRentalDays(startDate: string, endDate: string): number {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  if (!isValid(start) || !isValid(end)) return 1;
  const diff = differenceInCalendarDays(end, start);
  return Math.max(1, diff + 1);
}

export function calcRentalPrice(
  camera: Camera,
  days: number,
  selectedAddonIds: string[] = [],
  addonsCatalog: BookingAddon[] = []
): {
  baseTotal: number;
  dailyRateApplied: number;
  discountPercent: number;
  addonsTotal: number;
  grandTotal: number;
} {
  const safeDays = Math.max(1, days);
  let baseTotal = 0;
  let dailyRateApplied = camera.pricing.daily;

  if (safeDays >= 7 && camera.pricing.weekly > 0) {
    const weeks = Math.floor(safeDays / 7);
    const remDays = safeDays % 7;
    const perDayWeekly = Math.round(camera.pricing.weekly / 7);
    baseTotal = weeks * camera.pricing.weekly + remDays * perDayWeekly;
    dailyRateApplied = perDayWeekly;
  } else if (safeDays >= 2 && camera.pricing.two_days > 0) {
    baseTotal = safeDays * camera.pricing.two_days;
    dailyRateApplied = camera.pricing.two_days;
  } else {
    baseTotal = safeDays * camera.pricing.daily;
    dailyRateApplied = camera.pricing.daily;
  }

  const fullPrice = safeDays * camera.pricing.daily;
  const discountPercent =
    fullPrice > 0 ? Math.max(0, Math.round(((fullPrice - baseTotal) / fullPrice) * 100)) : 0;

  const addonsTotal = selectedAddonIds.reduce((sum, addonId) => {
    const addon = addonsCatalog.find((a) => a.id === addonId);
    if (!addon) return sum;
    return sum + (addon.flat_fee ? addon.price_per_day : addon.price_per_day * safeDays);
  }, 0);

  return {
    baseTotal,
    dailyRateApplied,
    discountPercent,
    addonsTotal,
    grandTotal: baseTotal + addonsTotal,
  };
}

export function datesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA <= endB && endA >= startB;
}

export function checkCameraAvailability(
  camera: Camera,
  startDate: string,
  endDate: string,
  bookings: Booking[],
  excludeBookingId?: string
): {
  available: boolean;
  overlappingCount: number;
  remainingUnits: number;
  conflictingBookings: Booking[];
} {
  const activeStatuses = new Set(["pending", "confirmed", "picked_up"]);
  const conflictingBookings = bookings.filter(
    (b) =>
      b.camera_id === camera.id &&
      b.id !== excludeBookingId &&
      activeStatuses.has(b.status) &&
      datesOverlap(startDate, endDate, b.start_date, b.end_date)
  );
  const overlappingCount = conflictingBookings.length;
  const remainingUnits = Math.max(0, (camera.quantity || 1) - overlappingCount);
  return {
    available: camera.status === "available" && remainingUnits > 0,
    overlappingCount,
    remainingUnits,
    conflictingBookings,
  };
}

export function calcReadingTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function formatVietnameseDate(dateStr: string): string {
  try {
    const d = parseISO(dateStr);
    if (!isValid(d)) return dateStr;
    return format(d, "dd/MM/yyyy", { locale: vi });
  } catch {
    return dateStr;
  }
}

export function formatVietnameseLongDate(dateStr: string): string {
  try {
    const d = parseISO(dateStr);
    if (!isValid(d)) return dateStr;
    return format(d, "dd 'tháng' MM, yyyy", { locale: vi });
  } catch {
    return dateStr;
  }
}

export function generateBookingCode(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `HD${y}${m}${d}-${rand}`;
}

export function getStatusLabel(status: Booking["status"]): string {
  switch (status) {
    case "pending":
      return "Chờ xác nhận";
    case "confirmed":
      return "Đã giữ lịch";
    case "picked_up":
      return "Đang thuê";
    case "returned":
      return "Đã trả máy";
    case "cancelled":
      return "Đã hủy";
  }
}

export function getCategoryLabel(category: Camera["category"]): string {
  switch (category) {
    case "mirrorless":
      return "Mirrorless";
    case "vlog-gimbal":
      return "Vlog & Gimbal";
    case "lens":
      return "Ống kính";
    case "accessory":
      return "Phụ kiện";
  }
}
