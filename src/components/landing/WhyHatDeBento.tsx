"use client";

import { MapPin, Quote, Star } from "lucide-react";
import type { LandingContent, SiteSettings } from "@/types/database";

interface WhyHatDeBentoProps {
  content: LandingContent;
  settings: SiteSettings;
}

export function WhyHatDeBento({ content, settings }: WhyHatDeBentoProps) {
  return (
    <>
      {/* Why Hạt Dẻ Camera + Fragma-inspired Đà Nẵng Postcard */}
      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
              VÌ SAO CHỌN {settings.shop_name.toUpperCase()}?
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-cream sm:text-5xl">
              Gọn nhẹ thủ tục,{" "}
              <span className="font-serif font-normal italic text-chestnut">
                trọn vẹn trải nghiệm.
              </span>
            </h2>
          </div>

          {/* 3-Column Feature Trio (Dockring Feature Trio nod) */}
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {content.why_us.map((item) => (
              <div
                key={item.id}
                className="glass-panel flex flex-col justify-between rounded-3xl p-6 transition hover:border-chestnut/35"
              >
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-chestnut">
                    {item.eyebrow}
                  </span>
                  <h3 className="mt-3 text-xl font-semibold leading-snug text-cream">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-cream-muted">
                    {item.description}
                  </p>
                </div>
                <div className="mt-6 border-t border-white/[0.07] pt-4">
                  <span className="font-mono text-sm font-semibold text-viewfinder">
                    {item.metric}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Tactile Postcard Card — Inspired by Fragma UI Stamp Footer */}
          <div className="postcard-border mt-6 rounded-[30px] p-[2px]">
            <div className="relative overflow-hidden rounded-[28px] bg-[#13100D] p-6 sm:p-10">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-chestnut">
                    <MapPin className="h-3.5 w-3.5" />
                    {content.postcard_eyebrow}
                  </div>
                  <h3 className="mt-3 font-serif text-2xl font-normal italic leading-snug text-cream sm:text-3xl">
                    “{content.postcard_title}”
                  </h3>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-cream-muted sm:text-base">
                    {content.postcard_note}
                  </p>
                </div>

                {/* Perforated Vintage Đà Nẵng Stamp Emblem */}
                <div className="flex items-center justify-start lg:col-span-4 lg:justify-end">
                  <div className="relative flex w-full max-w-[260px] flex-col items-center rounded-2xl border border-dashed border-chestnut/45 bg-[#1B1612] p-5 text-center shadow-inner">
                    <div className="flex items-center gap-1 text-chestnut">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-chestnut" />
                      ))}
                    </div>
                    <span className="mt-2 font-mono text-2xl font-semibold text-cream">
                      {settings.google_rating.toFixed(1)} / 5.0
                    </span>
                    <span className="mt-0.5 text-xs text-cream-muted">
                      {settings.google_review_count} đánh giá 5★ trên Google Maps
                    </span>
                    <div className="mt-3 w-full border-t border-dashed border-white/10 pt-3 font-mono text-[10px] uppercase tracking-widest text-viewfinder">
                      16.0579°N · 108.2089°E · ĐÀ NẴNG
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Rental Process (Dockring Ready in three steps) */}
      <section
        id="quy-trinh"
        className="scroll-mt-20 border-y border-white/[0.06] bg-[#0D0B09]/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
              QUY TRÌNH THUÊ MÁY
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-cream sm:text-5xl">
              Sẵn sàng bấm máy{" "}
              <span className="font-serif font-normal italic text-chestnut">
                chỉ trong 3 bước.
              </span>
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {content.process_steps.map((step) => (
              <div
                key={step.step_number}
                className="glass-panel relative overflow-hidden rounded-3xl p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-3xl font-semibold text-chestnut/90">
                    {step.step_number}
                  </span>
                  <span className="rounded-full border border-viewfinder/25 bg-viewfinder/10 px-3 py-1 font-mono text-[11px] text-viewfinder">
                    {step.highlight}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-cream">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-cream-muted">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {content.testimonials.length > 0 ? (
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
                  PHẢN HỒI THỰC TẾ
                </span>
                <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-cream sm:text-4xl">
                  Khách đi Đà Nẵng nói gì{" "}
                  <span className="font-serif font-normal italic text-chestnut">
                    về Hạt Dẻ?
                  </span>
                </h2>
              </div>
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2 text-xs text-cream-muted transition hover:border-chestnut/50 hover:text-cream"
              >
                Xem đánh giá trên Google Maps ({settings.google_rating.toFixed(1)}★) →
              </a>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {content.testimonials.map((t) => (
                <article
                  key={t.id}
                  className="glass-panel flex flex-col justify-between rounded-3xl p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5 text-chestnut">
                        {Array.from({ length: t.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-chestnut" />
                        ))}
                      </div>
                      <Quote className="h-4 w-4 text-white/15" />
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-cream/90">
                      “{t.quote}”
                    </p>
                  </div>

                  <div className="mt-6 border-t border-white/[0.07] pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <strong className="block text-sm font-medium text-cream">
                          {t.customer_name}
                        </strong>
                        <span className="block text-xs text-cream-muted">
                          {t.role}
                        </span>
                      </div>
                      <span className="rounded-full border border-chestnut/25 bg-chestnut/10 px-2.5 py-1 font-mono text-[10px] text-chestnut">
                        {t.camera_used}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
