"use client";

import Link from "next/link";
import { ArrowUp, CalendarCheck, Phone } from "lucide-react";
import type { FinalCtaContent, SiteSettings } from "@/types/database";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { BrandMark } from "./Navbar";

interface FooterProps {
  settings: SiteSettings;
  finalCta?: FinalCtaContent;
  onOpenBooking?: () => void;
  showCta?: boolean;
}

export function Footer({
  settings,
  finalCta,
  onOpenBooking,
  showCta = true,
}: FooterProps) {
  const activeSocials = settings.social_links
    .filter((s) => s.is_active && s.url?.trim())
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.07] bg-[#090807]">
      {/* Final CTA over Glowing Amber Horizon — Dockring signature */}
      {showCta && finalCta ? (
        <div className="horizon-glow relative py-24 sm:py-32">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-chestnut">
              {finalCta.eyebrow}
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-cream sm:text-5xl lg:text-[3.5rem] lg:leading-[1.12]">
              {finalCta.headline_prefix}{" "}
              <span className="font-serif font-normal italic text-chestnut">
                {finalCta.headline_italic}
              </span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-cream-muted sm:text-base">
              {finalCta.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              {onOpenBooking ? (
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cream px-7 py-3.5 text-sm font-semibold text-obsidian transition hover:bg-chestnut"
                >
                  <CalendarCheck className="h-4 w-4" />
                  {finalCta.primary_button}
                </button>
              ) : (
                <Link
                  href="/#tinh-gia"
                  className="inline-flex items-center gap-2 rounded-full bg-cream px-7 py-3.5 text-sm font-semibold text-obsidian transition hover:bg-chestnut"
                >
                  <CalendarCheck className="h-4 w-4" />
                  {finalCta.primary_button}
                </Link>
              )}
              <a
                href={`tel:${settings.phone}`}
                className="glass-pill inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-mono text-sm text-cream transition hover:border-chestnut/50"
              >
                <Phone className="h-4 w-4 text-chestnut" />
                {finalCta.secondary_button}
              </a>
            </div>
          </div>
          {/* Subtle curved horizon arc line */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-chestnut/50 to-transparent" />
        </div>
      ) : null}

      {/* Footer Navigation + Fragma UI Oversized Brand Wordmark */}
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <BrandMark />
              <div>
                <span className="block text-base font-semibold text-cream">
                  {settings.shop_name}
                </span>
                <span className="block font-mono text-[11px] text-cream-muted">
                  {settings.district_city} · {settings.opening_hours}
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-cream-muted">
              {settings.shop_tagline}. {settings.address}.
            </p>
            {activeSocials.length > 0 ? (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {activeSocials.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={soc.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-cream-muted transition hover:border-chestnut/50 hover:text-cream"
                  >
                    <SocialIcon platform={soc.platform} className="h-3.5 w-3.5 text-chestnut" />
                    <span>{soc.label}</span>
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-chestnut">
                Thiết bị
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-cream-muted">
                <li>
                  <Link href="/may-anh" className="hover:text-cream">
                    Tất cả máy ảnh
                  </Link>
                </li>
                <li>
                  <Link href="/may-anh/fujifilm-xt3" className="hover:text-cream">
                    Fujifilm X-T3
                  </Link>
                </li>
                <li>
                  <Link href="/may-anh/canon-eos-r50" className="hover:text-cream">
                    Canon EOS R50
                  </Link>
                </li>
                <li>
                  <Link href="/may-anh/dji-osmo-pocket-4" className="hover:text-cream">
                    DJI Osmo Pocket 4
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-chestnut">
                Khám phá
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-cream-muted">
                <li>
                  <Link href="/#tinh-gia" className="hover:text-cream">
                    Tính giá & Lịch trống
                  </Link>
                </li>
                <li>
                  <Link href="/#quy-trinh" className="hover:text-cream">
                    Quy trình thuê máy
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-cream">
                    Blog & Kinh nghiệm
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="hover:text-cream">
                    Câu hỏi thường gặp
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-chestnut">
                Quản trị & SEO
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-cream-muted">
                <li>
                  <Link href="/admin" className="hover:text-cream">
                    Đăng nhập Admin CMS
                  </Link>
                </li>
                <li>
                  <Link href="/sitemap.xml" className="hover:text-cream">
                    XML Sitemap
                  </Link>
                </li>
                <li>
                  <Link href="/robots.txt" className="hover:text-cream">
                    Robots.txt
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Oversized Editorial Display Wordmark (Fragma UI signature) + Back to Top */}
        <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-white/[0.07] pt-8 sm:flex-row sm:items-end">
          <div className="select-none font-serif text-4xl font-semibold tracking-tight text-transparent bg-gradient-to-r from-cream/90 via-chestnut to-chestnut-deep/70 bg-clip-text sm:text-6xl lg:text-7xl">
            {settings.shop_name.toUpperCase()}
            <span className="text-viewfinder">.</span>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-chestnut text-obsidian shadow-[0_8px_28px_-6px_rgba(232,155,79,0.65)] transition hover:scale-105 hover:bg-cream"
            aria-label="Lên đầu trang"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-cream-muted/70">
          <span>
            © {new Date().getFullYear()} {settings.shop_name} — Cho thuê máy ảnh Đà Nẵng.
          </span>
          <span className="font-mono">
            Thanh Khê · Đà Nẵng · {settings.phone_display}
          </span>
        </div>
      </div>
    </footer>
  );
}
