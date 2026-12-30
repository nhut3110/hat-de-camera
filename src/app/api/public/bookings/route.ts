import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createBooking,
  getBookings,
  getCameraById,
  getLandingContent,
  getSiteSettings,
} from "@/lib/data-service";
import {
  calcRentalDays,
  calcRentalPrice,
  checkCameraAvailability,
  generateBookingCode,
} from "@/lib/utils";
import { notifyBookingWebhook } from "@/lib/webhook";

const createBookingSchema = z.object({
  camera_id: z.string().min(1, "Vui lòng chọn máy ảnh."),
  customer_name: z.string().trim().min(2, "Vui lòng nhập họ tên."),
  customer_phone: z
    .string()
    .trim()
    .min(8, "Số điện thoại chưa hợp lệ.")
    .max(20, "Số điện thoại quá dài."),
  customer_zalo: z.string().trim().max(50).optional().default(""),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày nhận máy không hợp lệ."),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày trả máy không hợp lệ."),
  pickup_time: z.string().trim().default("08:00"),
  return_time: z.string().trim().default("20:00"),
  addons: z.array(z.string()).optional().default([]),
  delivery_method: z.enum(["pickup", "delivery"]).default("pickup"),
  delivery_address: z.string().trim().max(250).optional().default(""),
  customer_note: z.string().trim().max(500).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Thông tin đặt lịch chưa hợp lệ.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (input.end_date < input.start_date) {
      return NextResponse.json(
        { error: "Ngày trả máy phải sau hoặc bằng ngày nhận máy." },
        { status: 400 }
      );
    }

    const [camera, existingBookings, content, settings] = await Promise.all([
      getCameraById(input.camera_id),
      getBookings({ publicBusyOnly: true }),
      getLandingContent(),
      getSiteSettings(),
    ]);

    if (!camera || camera.status === "hidden") {
      return NextResponse.json(
        { error: "Thiết bị bạn chọn không tồn tại." },
        { status: 404 }
      );
    }

    const availability = checkCameraAvailability(
      camera,
      input.start_date,
      input.end_date,
      existingBookings
    );

    if (!availability.available) {
      return NextResponse.json(
        {
          error: `${camera.name} đã kín lịch trong khoảng ${input.start_date} → ${input.end_date}. Vui lòng chọn ngày khác hoặc nhắn Zalo ${settings.phone_display} để shop sắp xếp!`,
          code: "DATE_CONFLICT",
        },
        { status: 409 }
      );
    }

    const rentalDays = calcRentalDays(input.start_date, input.end_date);
    const priceBreakdown = calcRentalPrice(
      camera,
      rentalDays,
      input.addons,
      content.addons_catalog
    );

    const booking = await createBooking({
      booking_code: generateBookingCode(),
      camera_id: camera.id,
      camera_name: camera.name,
      customer_name: input.customer_name,
      customer_phone: input.customer_phone,
      customer_zalo: input.customer_zalo || input.customer_phone,
      customer_id_note: "",
      start_date: input.start_date,
      end_date: input.end_date,
      pickup_time: input.pickup_time,
      return_time: input.return_time,
      rental_days: rentalDays,
      addons: input.addons,
      total_price: priceBreakdown.grandTotal,
      deposit_amount: camera.deposit_amount,
      deposit_paid: false,
      delivery_method: input.delivery_method,
      delivery_address: input.delivery_address,
      status: "pending",
      customer_note: input.customer_note,
      admin_note: "",
      source: "website",
    }, { isPublicRequest: true });

    // Dispatch non-blocking notification to Cloudflare Worker if configured
    notifyBookingWebhook(booking, settings).catch(() => {});

    revalidatePath("/");
    revalidatePath(`/may-anh/${camera.slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/bookings");

    return NextResponse.json(
      {
        booking: {
          booking_code: booking.booking_code,
          camera_name: booking.camera_name,
          start_date: booking.start_date,
          end_date: booking.end_date,
          rental_days: booking.rental_days,
          total_price: booking.total_price,
          deposit_amount: booking.deposit_amount,
          status: booking.status,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Không thể gửi yêu cầu đặt lịch." },
      { status: 500 }
    );
  }
}
