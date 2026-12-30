"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, CalendarCheck, Phone, ShieldCheck } from "lucide-react";
import type { SiteSettings } from "@/types/database";

interface NavbarProps {
  settings: SiteSettings;
  onOpenBooking?: () => void;
}

export function BrandMark() {
  return (
    <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F3B067] via-[#D97736] to-[#8F4216] shadow-[0_6px_20px_-4px_rgba(232,155,79,0.55)] ring-1 ring-white/20">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5 text-[#120B07]"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="3.2" />
        <path d="M12 3.5v4.8M19.36 7.75l-4.15 2.4M19.36 16.25l-4.15-2.4M12 20.5v-4.8M4.64 16.25l4.15-2.4M4.64 7.75l4.15 2.4" />
      </svg>
    </span>
  );
}

export function Navbar({ settings, onOpenBooking }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: "Kho máy", href: "/#kho-may" },
    { label: "Tính giá & Lịch trống", href: "/#tinh-gia" },
    { label: "Quy trình", href: "/#quy-trinh" },
    { label: "Blog & Góc ảnh", href: "/blog" },
    { label: "Địa chỉ", href: "/#lien-he" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#090807]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <BrandMark />
          <div className="leading-tight">
            <span className="block text-[0.95rem] font-semibold tracking-tight text-cream">
              {settings.shop_name}
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-cream-muted/80">
              Đà Nẵng · Rental
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-1.5 text-sm text-cream-muted transition hover:bg-white/[0.05] hover:text-cream"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <a
            href={`tel:${settings.phone}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-cream-muted transition hover:border-chestnut/40 hover:text-cream"
          >
            <Phone className="h-3.5 w-3.5 text-chestnut" />
            {settings.phone_display}
          </a>

          <Link
            href="/admin"
            title="Trang quản trị CMS & Lịch cho thuê"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-cream-muted transition hover:border-white/25 hover:text-cream"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-viewfinder" />
            Admin
          </Link>

          {onOpenBooking ? (
            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cream px-4 py-1.5 text-sm font-medium text-obsidian transition hover:bg-chestnut hover:text-obsidian"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              Đặt lịch
            </button>
          ) : (
            <Link
              href="/#tinh-gia"
              className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-1.5 text-sm font-medium text-obsidian transition hover:bg-chestnut hover:text-obsidian"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              Đặt lịch
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-cream md:hidden"
          aria-label="Mở menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-white/[0.07] bg-[#0D0B09]/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm text-cream-muted transition hover:bg-white/[0.06] hover:text-cream"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/may-anh"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm text-cream-muted transition hover:bg-white/[0.06] hover:text-cream"
            >
              Tất cả thiết bị
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm text-viewfinder transition hover:bg-white/[0.06]"
            >
              Quản trị Admin CMS
            </Link>
          </div>
          <div className="mt-4 flex items-center gap-2 border-t border-white/[0.08] pt-4">
            <a
              href={`tel:${settings.phone}`}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 py-2.5 font-mono text-xs text-cream"
            >
              <Phone className="h-3.5 w-3.5 text-chestnut" />
              {settings.phone_display}
            </a>
            {onOpenBooking ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBooking();
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-cream py-2.5 text-sm font-medium text-obsidian"
              >
                <CalendarCheck className="h-4 w-4" />
                Đặt lịch ngay
              </button>
            ) : (
              <Link
                href="/#tinh-gia"
                onClick={() => setMobileOpen(false)}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-cream py-2.5 text-sm font-medium text-obsidian"
              >
                Đặt lịch ngay
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
