import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  createBooking,
  deleteBooking,
  getBookings,
  getCameraById,
  getLandingContent,
  updateBooking,
} from "@/lib/data-service";
import { requireAdminAuth } from "@/lib/supabase/server";
import {
  calcRentalDays,
  calcRentalPrice,
  checkCameraAvailability,
  generateBookingCode,
} from "@/lib/utils";
import type { Booking } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }
  const bookings = await getBookings();
  return NextResponse.json({ bookings });
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<Booking> & {
      force_override?: boolean;
    };

    if (!body.camera_id || !body.customer_name || !body.customer_phone || !body.start_date || !body.end_date) {
      return NextResponse.json(
        { error: "Vui lòng điền đủ máy, khách hàng, SĐT và ngày thuê." },
        { status: 400 }
      );
    }

    const [camera, allBookings, content] = await Promise.all([
      getCameraById(body.camera_id),
      getBookings(),
      getLandingContent(),
    ]);

    if (!camera) {
      return NextResponse.json({ error: "Không tìm thấy thiết bị." }, { status: 404 });
    }

    if (!body.force_override) {
      const check = checkCameraAvailability(
        camera,
        body.start_date,
        body.end_date,
        allBookings
      );
      if (!check.available) {
        return NextResponse.json(
          {
            error: `Trùng lịch với ${check.overlappingCount} đơn hiện có cho ${camera.name}. Bật "Vẫn tạo lịch" nếu muốn ghi đè.`,
            code: "DATE_CONFLICT",
          },
          { status: 409 }
        );
      }
    }

    const days = calcRentalDays(body.start_date, body.end_date);
    const calc = calcRentalPrice(
      camera,
      days,
      body.addons || [],
      content.addons_catalog
    );

    const created = await createBooking({
      booking_code: body.booking_code || generateBookingCode(),
      camera_id: camera.id,
      camera_name: camera.name,
      customer_name: body.customer_name.trim(),
      customer_phone: body.customer_phone.trim(),
      customer_zalo: body.customer_zalo?.trim() || "",
      customer_id_note: body.customer_id_note?.trim() || "",
      start_date: body.start_date,
      end_date: body.end_date,
      pickup_time: body.pickup_time || "08:00",
      return_time: body.return_time || "20:00",
      rental_days: days,
      addons: body.addons || [],
      total_price:
        typeof body.total_price === "number" && body.total_price > 0
          ? body.total_price
          : calc.grandTotal,
      deposit_amount:
        typeof body.deposit_amount === "number"
          ? body.deposit_amount
          : camera.deposit_amount,
      deposit_paid: Boolean(body.deposit_paid),
      delivery_method: body.delivery_method || "pickup",
      delivery_address: body.delivery_address?.trim() || "",
      status: body.status || "confirmed",
      customer_note: body.customer_note?.trim() || "",
      admin_note: body.admin_note?.trim() || "",
      source: body.source || "zalo",
    });

    revalidatePath("/");
    revalidatePath(`/may-anh/${camera.slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/bookings");

    return NextResponse.json({ booking: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi tạo lịch cho thuê." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<Booking> & { id: string };
    if (!body.id) {
      return NextResponse.json({ error: "Thiếu ID đơn đặt lịch." }, { status: 400 });
    }

    const patch = { ...body };
    delete (patch as { id?: string }).id;

    if (patch.start_date && patch.end_date) {
      patch.rental_days = calcRentalDays(patch.start_date, patch.end_date);
    }

    const updated = await updateBooking(body.id, patch);

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/bookings");

    return NextResponse.json({ booking: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi cập nhật lịch thuê." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID đơn." }, { status: 400 });
    }
    await deleteBooking(id);
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/bookings");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi xóa đơn đặt lịch." },
      { status: 500 }
    );
  }
}
