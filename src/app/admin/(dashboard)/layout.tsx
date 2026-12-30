import { redirect } from "next/navigation";
import { getBookings, getDataMode, getSiteSettings } from "@/lib/data-service";
import { requireAdminAuth } from "@/lib/supabase/server";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    redirect("/admin/login");
  }

  const [settings, bookings] = await Promise.all([
    getSiteSettings(),
    getBookings(),
  ]);

  const pendingCount = bookings.filter((b) => b.status === "pending").length;

  return (
    <div className="min-h-screen bg-[#090807] text-cream lg:flex">
      <AdminSidebar
        shopName={settings.shop_name}
        dataMode={getDataMode()}
        userEmail={auth.userEmail}
        pendingBookingsCount={pendingCount}
      />
      <div className="min-w-0 flex-1">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </div>
    </div>
  );
}
