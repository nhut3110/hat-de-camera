"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  Camera,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Paintbrush,
  Settings,
  X,
} from "lucide-react";
import { useState } from "react";
import { BrandMark } from "@/components/landing/Navbar";
import { createClient } from "@/lib/supabase/client";

interface AdminSidebarProps {
  shopName: string;
  dataMode: "supabase" | "demo";
  userEmail?: string;
  pendingBookingsCount: number;
}

export function AdminSidebar({
  shopName,
  dataMode,
  userEmail,
  pendingBookingsCount,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true },
    {
      href: "/admin/bookings",
      label: "Lịch cho thuê",
      icon: CalendarDays,
      badge: pendingBookingsCount > 0 ? pendingBookingsCount : undefined,
    },
    { href: "/admin/cameras", label: "Kho máy ảnh", icon: Camera },
    { href: "/admin/posts", label: "Bài viết & SEO", icon: FileText },
    { href: "/admin/content", label: "Nội dung Landing", icon: Paintbrush },
    { href: "/admin/settings", label: "Cài đặt, SEO & MXH", icon: Settings },
  ];

  const handleSignOut = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
      router.push("/admin/login");
      router.refresh();
    } else {
      router.push("/");
    }
  };

  const renderNav = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <Link href="/admin" className="flex items-center gap-3">
            <BrandMark />
            <div className="leading-tight">
              <span className="block text-sm font-semibold text-cream">
                {shopName}
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-chestnut">
                CMS Admin
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-cream-muted lg:hidden"
            aria-label="Đóng menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Indicator */}
        <div className="px-4 pt-4">
          <div
            className={`flex items-center justify-between rounded-xl border px-3 py-2 font-mono text-[10px] ${
              dataMode === "supabase"
                ? "border-viewfinder/30 bg-viewfinder/10 text-viewfinder"
                : "border-chestnut/35 bg-chestnut/10 text-chestnut"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  dataMode === "supabase" ? "bg-viewfinder" : "bg-chestnut"
                }`}
              />
              {dataMode === "supabase" ? "SUPABASE LIVE" : "CHẾ ĐỘ DEMO CỤC BỘ"}
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="mt-4 space-y-1 px-3">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition ${
                  active
                    ? "bg-chestnut/15 font-medium text-chestnut ring-1 ring-chestnut/30"
                    : "text-cream-muted hover:bg-white/[0.04] hover:text-cream"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge ? (
                  <span className="rounded-full bg-chestnut px-2 py-0.5 font-mono text-[10px] font-semibold text-obsidian">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="space-y-2 border-t border-white/[0.07] p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-cream transition hover:border-chestnut/45 hover:text-chestnut"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Xem Landing Page
        </Link>
        <div className="flex items-center justify-between rounded-xl bg-black/30 px-3 py-2 text-[11px]">
          <span className="truncate text-cream-muted">
            {userEmail || "admin@hatdecamera.vn"}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            title="Đăng xuất"
            className="ml-2 cursor-pointer text-cream-muted transition hover:text-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/[0.07] bg-[#0D0B09]/95 px-4 backdrop-blur-xl lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 text-sm text-cream"
        >
          <Menu className="h-5 w-5 text-chestnut" />
          <span className="font-semibold">{shopName} Admin</span>
        </button>
        <Link href="/" className="font-mono text-xs text-chestnut">
          Xem web ↗
        </Link>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 border-r border-white/10 bg-[#0D0B09]">
            {renderNav()}
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-black/70 backdrop-blur-xs"
            aria-label="Đóng nền"
          />
        </div>
      ) : null}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.07] bg-[#0D0B09] lg:block">
        <div className="sticky top-0 h-screen">{renderNav()}</div>
      </aside>
    </>
  );
}
