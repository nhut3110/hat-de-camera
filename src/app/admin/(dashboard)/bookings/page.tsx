import { getBookings, getCameras } from "@/lib/data-service";
import { BookingsManager } from "@/components/admin/BookingsManager";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const [bookings, cameras] = await Promise.all([
    getBookings(),
    getCameras({ includeHidden: true }),
  ]);

  return <BookingsManager initialBookings={bookings} cameras={cameras} />;
}
