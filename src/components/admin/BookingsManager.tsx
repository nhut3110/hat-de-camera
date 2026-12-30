"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { vi } from "date-fns/locale";
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  List,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { Booking, BookingStatus, Camera } from "@/types/database";
import {
  checkCameraAvailability,
  formatVND,
  getStatusLabel,
} from "@/lib/utils";

interface BookingsManagerProps {
  initialBookings: Booking[];
  cameras: Camera[];
}

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const STATUS_STYLE: Record<BookingStatus, string> = {
  pending: "border-amber-400/35 bg-amber-400/15 text-amber-200",
  confirmed: "border-sky-400/35 bg-sky-400/15 text-sky-200",
  picked_up: "border-viewfinder/35 bg-viewfinder/15 text-viewfinder",
  returned: "border-white/15 bg-white/[0.06] text-cream-muted",
  cancelled: "border-rose-500/25 bg-rose-500/10 text-rose-300 line-through",
};

export function BookingsManager({
  initialBookings,
  cameras,
}: BookingsManagerProps) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [cameraFilter, setCameraFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  // Create / Inspect modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New manual booking form
  const [formCameraId, setFormCameraId] = useState(cameras[0]?.id || "");
  const [formStartDate, setFormStartDate] = useState(todayIso());
  const [formEndDate, setFormEndDate] = useState(todayIso());
  const [formPickupTime, setFormPickupTime] = useState("08:00");
  const [formReturnTime, setFormReturnTime] = useState("20:00");
  const [formCustomerName, setFormCustomerName] = useState("");
  const [formCustomerPhone, setFormCustomerPhone] = useState("");
  const [formStatus, setFormStatus] = useState<BookingStatus>("confirmed");
  const [formDepositPaid, setFormDepositPaid] = useState(false);
  const [formSource, setFormSource] = useState<Booking["source"]>("zalo");
  const [formAdminNote, setFormAdminNote] = useState("");
  const [forceOverride, setForceOverride] = useState(false);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (cameraFilter !== "all" && b.camera_id !== cameraFilter) return false;
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (q) {
        return (
          b.customer_name.toLowerCase().includes(q) ||
          b.customer_phone.toLowerCase().includes(q) ||
          b.booking_code.toLowerCase().includes(q) ||
          b.camera_name.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, cameraFilter, statusFilter, search]);

  // Monthly calendar days grid
  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  // Live overlap check in creation modal
  const selectedFormCamera = cameras.find((c) => c.id === formCameraId);
  const conflictCheck = useMemo(() => {
    if (!selectedFormCamera) return null;
    return checkCameraAvailability(
      selectedFormCamera,
      formStartDate,
      formEndDate,
      bookings
    );
  }, [selectedFormCamera, formStartDate, formEndDate, bookings]);

  const openNewBooking = (prefillDate?: string) => {
    setSelectedBooking(null);
    setFormCameraId(cameraFilter !== "all" ? cameraFilter : cameras[0]?.id || "");
    setFormStartDate(prefillDate || todayIso());
    setFormEndDate(prefillDate || todayIso());
    setFormCustomerName("");
    setFormCustomerPhone("");
    setFormStatus("confirmed");
    setFormDepositPaid(false);
    setFormSource("zalo");
    setFormAdminNote("");
    setForceOverride(false);
    setError(null);
    setModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          camera_id: formCameraId,
          customer_name: formCustomerName,
          customer_phone: formCustomerPhone,
          start_date: formStartDate,
          end_date: formEndDate,
          pickup_time: formPickupTime,
          return_time: formReturnTime,
          status: formStatus,
          deposit_paid: formDepositPaid,
          source: formSource,
          admin_note: formAdminNote,
          force_override: forceOverride,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tạo lịch.");
      } else {
        setBookings((prev) => [data.booking, ...prev]);
        setModalOpen(false);
      }
    } catch {
      setError("Lỗi mạng khi lưu lịch.");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (id: string, patch: Partial<Booking>) => {
    const res = await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      const data = await res.json();
      setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
      if (selectedBooking?.id === id) {
        setSelectedBooking(data.booking);
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn chắc chắn muốn xóa vĩnh viễn lịch thuê này?")) return;
    const res = await fetch(`/api/admin/bookings?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setBookings((prev) => prev.filter((b) => b.id !== id));
      if (selectedBooking?.id === id) {
        setSelectedBooking(null);
        setModalOpen(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
            QUẢN LÝ LỊCH CHO THUÊ MÁY
          </span>
          <h1 className="mt-1 text-2xl font-semibold text-cream sm:text-3xl">
            Lịch đặt máy & Theo dõi cọc
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-white/10 bg-black/40 p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 transition ${
                viewMode === "calendar"
                  ? "bg-chestnut font-semibold text-obsidian"
                  : "text-cream-muted hover:text-cream"
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              Lịch tháng
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 transition ${
                viewMode === "list"
                  ? "bg-chestnut font-semibold text-obsidian"
                  : "text-cream-muted hover:text-cream"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Danh sách ({filteredBookings.length})
            </button>
          </div>
          <button
            type="button"
            onClick={() => openNewBooking()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-xs font-semibold text-obsidian transition hover:bg-chestnut"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm lịch thủ công
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-panel flex flex-wrap items-center gap-3 rounded-2xl p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-cream-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên khách, SĐT, mã đơn..."
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pr-3 pl-9 text-xs text-cream outline-none focus:border-chestnut"
          />
        </div>
        <select
          value={cameraFilter}
          onChange={(e) => setCameraFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#120F0C] px-3 py-2 text-xs text-cream outline-none focus:border-chestnut"
        >
          <option value="all">Tất cả máy ({cameras.length})</option>
          {cameras.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#120F0C] px-3 py-2 text-xs text-cream outline-none focus:border-chestnut"
        >
          <option value="all">Mọi trạng thái</option>
          <option value="pending">Chờ xác nhận</option>
          <option value="confirmed">Đã giữ lịch</option>
          <option value="picked_up">Đang thuê</option>
          <option value="returned">Đã trả máy</option>
          <option value="cancelled">Đã hủy</option>
        </select>
      </div>

      {/* Calendar View */}
      {viewMode === "calendar" ? (
        <div className="glass-panel overflow-hidden rounded-3xl p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] hover:border-chestnut/50"
                aria-label="Tháng trước"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <h2 className="min-w-[160px] text-center text-base font-semibold capitalize text-cream">
                {format(currentMonth, "MMMM yyyy", { locale: vi })}
              </h2>
              <button
                type="button"
                onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] hover:border-chestnut/50"
                aria-label="Tháng sau"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentMonth(new Date())}
                className="ml-2 cursor-pointer rounded-full border border-white/10 px-3 py-1 text-xs text-cream-muted hover:text-cream"
              >
                Hôm nay
              </button>
            </div>
            <span className="text-xs text-cream-muted">
              Bấm vào ô ngày để tạo lịch nhanh · Bấm vào đơn để đổi trạng thái
            </span>
          </div>

          <div className="grid grid-cols-7 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 text-xs">
            {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((dayName) => (
              <div
                key={dayName}
                className="bg-[#120F0C] py-2.5 text-center font-mono text-[11px] font-semibold text-chestnut"
              >
                {dayName}
              </div>
            ))}

            {calendarDays.map((day) => {
              const iso = format(day, "yyyy-MM-dd");
              const inMonth = isSameMonth(day, currentMonth);
              const isToday = iso === todayIso();
              const dayBookings = filteredBookings.filter(
                (b) =>
                  b.status !== "cancelled" &&
                  b.start_date <= iso &&
                  b.end_date >= iso
              );

              return (
                <div
                  key={iso}
                  onClick={() => openNewBooking(iso)}
                  className={`min-h-[104px] cursor-pointer p-2 transition hover:bg-white/[0.04] ${
                    inMonth ? "bg-[#0D0B09]" : "bg-[#090807] opacity-45"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] ${
                        isToday
                          ? "bg-chestnut font-bold text-obsidian"
                          : "text-cream-muted"
                      }`}
                    >
                      {format(day, "d")}
                    </span>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {dayBookings.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBooking(b);
                          setModalOpen(true);
                        }}
                        className={`block w-full cursor-pointer truncate rounded-lg border px-1.5 py-1 text-left text-[10px] font-medium transition hover:brightness-110 ${STATUS_STYLE[b.status]}`}
                      >
                        {b.camera_name.replace("DJI Osmo ", "").replace("Canon EOS ", "")} ·{" "}
                        {b.customer_name}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* List View */
        <div className="glass-panel overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-black/30 font-mono text-[11px] uppercase tracking-wider text-cream-muted">
                <tr>
                  <th className="px-4 py-3.5">Mã / Máy ảnh</th>
                  <th className="px-4 py-3.5">Khách hàng</th>
                  <th className="px-4 py-3.5">Lịch thuê</th>
                  <th className="px-4 py-3.5">Tiền / Cọc</th>
                  <th className="px-4 py-3.5">Trạng thái</th>
                  <th className="px-4 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-cream-muted"
                    >
                      Chưa có đơn phù hợp bộ lọc.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3.5">
                        <span className="block font-mono text-[11px] text-chestnut">
                          {b.booking_code}
                        </span>
                        <strong className="text-sm text-cream">
                          {b.camera_name}
                        </strong>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-cream">
                          {b.customer_name}
                        </div>
                        <div className="font-mono text-[11px] text-cream-muted">
                          {b.customer_phone} · {b.source}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px]">
                        <div className="text-cream">
                          {b.start_date} → {b.end_date}
                        </div>
                        <div className="text-cream-muted">
                          {b.pickup_time} – {b.return_time} ({b.rental_days} ngày)
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-mono font-semibold text-cream">
                          {formatVND(b.total_price)}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickPatch(b.id, {
                              deposit_paid: !b.deposit_paid,
                            })
                          }
                          className={`mt-1 inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[10px] ${
                            b.deposit_paid
                              ? "bg-viewfinder/15 text-viewfinder"
                              : "bg-white/10 text-cream-muted"
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {b.deposit_paid ? "Đã cọc" : "Chưa cọc"}
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={b.status}
                          onChange={(e) =>
                            handleQuickPatch(b.id, {
                              status: e.target.value as BookingStatus,
                            })
                          }
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium outline-none ${STATUS_STYLE[b.status]}`}
                        >
                          <option value="pending" className="bg-[#120F0C] text-cream">
                            Chờ xác nhận
                          </option>
                          <option value="confirmed" className="bg-[#120F0C] text-cream">
                            Đã giữ lịch
                          </option>
                          <option value="picked_up" className="bg-[#120F0C] text-cream">
                            Đang thuê
                          </option>
                          <option value="returned" className="bg-[#120F0C] text-cream">
                            Đã trả máy
                          </option>
                          <option value="cancelled" className="bg-[#120F0C] text-cream">
                            Đã hủy
                          </option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBooking(b);
                              setModalOpen(true);
                            }}
                            className="cursor-pointer rounded-lg border border-white/12 px-2.5 py-1 text-cream hover:border-chestnut"
                          >
                            Chi tiết
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(b.id)}
                            className="cursor-pointer rounded-lg border border-rose-500/20 p-1.5 text-rose-400 hover:bg-rose-500/15"
                            aria-label="Xóa đơn"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Inspect Existing OR Create Manual Booking */}
      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="glass-panel relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/12 text-cream-muted hover:text-cream"
            >
              <X className="h-4 w-4" />
            </button>

            {selectedBooking ? (
              <div className="space-y-4">
                <div>
                  <span className="font-mono text-xs text-chestnut">
                    {selectedBooking.booking_code} · Nguồn: {selectedBooking.source}
                  </span>
                  <h3 className="mt-1 text-xl font-semibold text-cream">
                    {selectedBooking.camera_name}
                  </h3>
                </div>

                <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/35 p-4 text-xs sm:grid-cols-2">
                  <div>
                    <span className="text-cream-muted">Khách hàng</span>
                    <p className="mt-0.5 font-medium text-cream">
                      {selectedBooking.customer_name}
                    </p>
                  </div>
                  <div>
                    <span className="text-cream-muted">SĐT / Zalo</span>
                    <p className="mt-0.5 font-mono text-chestnut">
                      {selectedBooking.customer_phone}
                    </p>
                  </div>
                  <div>
                    <span className="text-cream-muted">Ngày nhận → trả</span>
                    <p className="mt-0.5 font-mono text-cream">
                      {selectedBooking.start_date} ({selectedBooking.pickup_time}) →{" "}
                      {selectedBooking.end_date} ({selectedBooking.return_time})
                    </p>
                  </div>
                  <div>
                    <span className="text-cream-muted">Tổng tiền thuê</span>
                    <p className="mt-0.5 font-mono text-base font-semibold text-cream">
                      {formatVND(selectedBooking.total_price)}
                    </p>
                  </div>
                  {selectedBooking.delivery_address ? (
                    <div className="sm:col-span-2">
                      <span className="text-cream-muted">Địa chỉ giao máy</span>
                      <p className="mt-0.5 text-cream">
                        {selectedBooking.delivery_address}
                      </p>
                    </div>
                  ) : null}
                  {selectedBooking.customer_note ? (
                    <div className="sm:col-span-2">
                      <span className="text-cream-muted">Ghi chú từ khách</span>
                      <p className="mt-0.5 text-cream">
                        {selectedBooking.customer_note}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div>
                  <span className="block text-xs font-medium text-cream-muted">
                    Đổi trạng thái nhanh
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(
                      [
                        "pending",
                        "confirmed",
                        "picked_up",
                        "returned",
                        "cancelled",
                      ] as BookingStatus[]
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          handleQuickPatch(selectedBooking.id, { status: st })
                        }
                        className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs transition ${
                          selectedBooking.status === st
                            ? STATUS_STYLE[st]
                            : "border-white/10 bg-white/[0.03] text-cream-muted hover:text-cream"
                        }`}
                      >
                        {getStatusLabel(st)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-xs">
                  <span>
                    Trạng thái cọc ({formatVND(selectedBooking.deposit_amount)})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickPatch(selectedBooking.id, {
                        deposit_paid: !selectedBooking.deposit_paid,
                      })
                    }
                    className={`cursor-pointer rounded-full px-3 py-1 font-medium ${
                      selectedBooking.deposit_paid
                        ? "bg-viewfinder text-obsidian"
                        : "bg-white/10 text-cream"
                    }`}
                  >
                    {selectedBooking.deposit_paid
                      ? "Đã nhận cọc ✓"
                      : "Đánh dấu đã cọc"}
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-cream-muted">
                    Ghi chú nội bộ của tiệm (CCCD, tình trạng máy, phụ kiện...)
                  </label>
                  <textarea
                    rows={2}
                    defaultValue={selectedBooking.admin_note || ""}
                    onBlur={(e) =>
                      handleQuickPatch(selectedBooking.id, {
                        admin_note: e.target.value,
                      })
                    }
                    placeholder="Nhập ghi chú nội bộ và bấm ra ngoài để tự lưu..."
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] p-3 text-xs text-cream outline-none focus:border-chestnut"
                  />
                </div>

                <div className="flex justify-between border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedBooking.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-500/30 px-4 py-2 text-xs text-rose-300 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Xóa đơn
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="cursor-pointer rounded-full bg-cream px-5 py-2 text-xs font-semibold text-obsidian"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-chestnut">
                    TẠO LỊCH THỦ CÔNG (ZALO / ĐIỆN THOẠI / TẠI TIỆM)
                  </span>
                  <h3 className="mt-1 text-xl font-semibold text-cream">
                    Thêm lịch cho thuê mới
                  </h3>
                </div>

                {error ? (
                  <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
                    {error}
                  </div>
                ) : null}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-cream-muted">
                      Thiết bị *
                    </label>
                    <select
                      value={formCameraId}
                      onChange={(e) => setFormCameraId(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream outline-none focus:border-chestnut"
                    >
                      {cameras.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.quantity} bộ)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-cream-muted">
                      Ngày nhận *
                    </label>
                    <input
                      type="date"
                      required
                      value={formStartDate}
                      onChange={(e) => {
                        setFormStartDate(e.target.value);
                        if (e.target.value > formEndDate)
                          setFormEndDate(e.target.value);
                      }}
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-cream-muted">
                      Ngày trả *
                    </label>
                    <input
                      type="date"
                      required
                      min={formStartDate}
                      value={formEndDate}
                      onChange={(e) => setFormEndDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-cream-muted">
                      Giờ nhận
                    </label>
                    <input
                      type="time"
                      value={formPickupTime}
                      onChange={(e) => setFormPickupTime(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-cream-muted">
                      Giờ trả
                    </label>
                    <input
                      type="time"
                      value={formReturnTime}
                      onChange={(e) => setFormReturnTime(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                    />
                  </div>
                </div>

                {conflictCheck && !conflictCheck.available ? (
                  <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-xs text-amber-200">
                    <div className="flex items-center gap-2 font-semibold">
                      <AlertTriangle className="h-4 w-4" />
                      Cảnh báo trùng lịch ({conflictCheck.overlappingCount} đơn)!
                    </div>
                    <label className="mt-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={forceOverride}
                        onChange={(e) => setForceOverride(e.target.checked)}
                      />
                      <span>Vẫn tạo lịch (ghi đè cảnh báo trùng)</span>
                    </label>
                  </div>
                ) : null}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-cream-muted">
                      Tên khách hàng *
                    </label>
                    <input
                      type="text"
                      required
                      value={formCustomerName}
                      onChange={(e) => setFormCustomerName(e.target.value)}
                      placeholder="Trần Thị B"
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-cream-muted">
                      Số điện thoại *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formCustomerPhone}
                      onChange={(e) => setFormCustomerPhone(e.target.value)}
                      placeholder="0905 xxx xxx"
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-cream-muted">
                      Trạng thái
                    </label>
                    <select
                      value={formStatus}
                      onChange={(e) =>
                        setFormStatus(e.target.value as BookingStatus)
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                    >
                      <option value="confirmed">Đã giữ lịch</option>
                      <option value="pending">Chờ xác nhận</option>
                      <option value="picked_up">Đang thuê</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-cream-muted">
                      Nguồn khách
                    </label>
                    <select
                      value={formSource}
                      onChange={(e) =>
                        setFormSource(e.target.value as Booking["source"])
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                    >
                      <option value="zalo">Zalo</option>
                      <option value="phone">Gọi điện</option>
                      <option value="walk_in">Ghé trực tiếp</option>
                      <option value="website">Website</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-cream">
                  <input
                    type="checkbox"
                    checked={formDepositPaid}
                    onChange={(e) => setFormDepositPaid(e.target.checked)}
                  />
                  <span>Khách đã chuyển cọc giữ lịch</span>
                </label>

                <div>
                  <label className="block text-xs text-cream-muted">
                    Ghi chú tiệm
                  </label>
                  <textarea
                    rows={2}
                    value={formAdminNote}
                    onChange={(e) => setFormAdminNote(e.target.value)}
                    placeholder="VD: Khách lấy thêm mic rời, nhận máy sáng 6h30..."
                    className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] p-2.5 text-xs text-cream"
                  />
                </div>

                <div className="flex justify-end gap-2 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="cursor-pointer rounded-full border border-white/15 px-4 py-2 text-xs text-cream"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cream px-5 py-2 text-xs font-semibold text-obsidian hover:bg-chestnut disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                    Lưu lịch thuê
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
