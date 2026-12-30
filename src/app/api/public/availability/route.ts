import { NextResponse } from "next/server";
import { getBookings, getCameras } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const cameraId = searchParams.get("cameraId");

    const [cameras, busyBookings] = await Promise.all([
      getCameras({ includeHidden: false }),
      getBookings({ publicBusyOnly: true }),
    ]);

    const filtered = cameraId
      ? busyBookings.filter((b) => b.camera_id === cameraId)
      : busyBookings;

    return NextResponse.json({
      cameras: cameras.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        quantity: c.quantity,
        status: c.status,
      })),
      busyRanges: filtered.map((b) => ({
        camera_id: b.camera_id,
        start_date: b.start_date,
        end_date: b.end_date,
        status: b.status,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi kiểm tra lịch trống." },
      { status: 500 }
    );
  }
}
