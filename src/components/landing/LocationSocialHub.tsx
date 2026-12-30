import {
  ArrowUpRight,
  Clock,
  MapPin,
  Phone,
  Share2,
  Star,
} from "lucide-react";
import type { SiteSettings } from "@/types/database";
import { SocialIcon, getSocialPlatformMeta } from "@/components/ui/SocialIcon";

export function LocationSocialHub({ settings }: { settings: SiteSettings }) {
  const activeSocials = settings.social_links
    .filter((s) => s.is_active && s.url?.trim())
    .sort((a, b) => a.sort_order - b.sort_order);

  const mapEmbedUrl = `https://www.google.com/maps?q=${settings.latitude},${settings.longitude}&hl=vi&z=16&output=embed`;

  return (
    <section
      id="lien-he"
      className="scroll-mt-20 border-t border-white/[0.06] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
            GHÉ TIỆM & KẾT NỐI
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-cream sm:text-5xl">
            Tìm {settings.shop_name}{" "}
            <span className="font-serif font-normal italic text-chestnut">
              ngay trung tâm Đà Nẵng.
            </span>
          </h2>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Left: Shop Contact Details & Dynamic Social Links */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="glass-panel rounded-3xl p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-chestnut/30 bg-chestnut/10 text-chestnut">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-cream-muted">
                    Địa chỉ nhận & trả máy
                  </span>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-cream">
                    {settings.address}
                  </p>
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-chestnut hover:underline"
                  >
                    Mở chỉ đường trên Google Maps
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-white/[0.07] pt-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-viewfinder/30 bg-viewfinder/10 text-viewfinder">
                  <Clock className="h-5 w-5" />
                </span>
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-cream-muted">
                    Giờ mở cửa mỗi ngày
                  </span>
                  <p className="mt-1 font-mono text-sm font-medium text-cream">
                    {settings.opening_hours}
                  </p>
                  <span className="mt-0.5 block text-xs text-cream-muted">
                    Hỗ trợ nhận sớm đi săn bình minh & trả tối sau khi dạo phố
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-white/[0.07] pt-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.05] text-cream">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-cream-muted">
                    Hotline / Zalo giữ máy nhanh
                  </span>
                  <a
                    href={`tel:${settings.phone}`}
                    className="mt-1 block font-mono text-lg font-semibold text-chestnut transition hover:text-cream"
                  >
                    {settings.phone_display}
                  </a>
                </div>
              </div>
            </div>

            {/* Dynamic Social Channels managed from Admin */}
            <div className="glass-panel rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cream-muted">
                  <Share2 className="h-3.5 w-3.5 text-chestnut" />
                  Kênh mạng xã hội chính thức
                </span>
                <span className="font-mono text-[10px] text-viewfinder">
                  {activeSocials.length} kênh đang bật
                </span>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {activeSocials.map((soc) => {
                  const meta = getSocialPlatformMeta(soc.platform);
                  return (
                    <a
                      key={soc.id}
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-3 transition hover:border-chestnut/45 hover:bg-white/[0.06]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${meta.badgeColor}`}
                        >
                          <SocialIcon platform={soc.platform} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <span className="block truncate text-xs font-semibold text-cream">
                            {soc.label}
                          </span>
                          <span className="block truncate font-mono text-[11px] text-cream-muted">
                            {soc.handle || meta.name}
                          </span>
                        </div>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-cream-muted transition group-hover:text-chestnut" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Embedded Google Maps Frame */}
          <div className="glass-panel relative overflow-hidden rounded-3xl p-2 lg:col-span-7">
            <div className="relative h-[380px] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#17130F] via-[#12100E] to-[#0D0B09] lg:h-full lg:min-h-[460px]">
              {/* Subtle fallback coordinates backdrop behind iframe */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center opacity-70">
                <MapPin className="h-7 w-7 text-chestnut/80" />
                <p className="mt-2 font-mono text-xs text-cream">
                  {settings.address}
                </p>
                <span className="mt-1 font-mono text-[11px] text-cream-muted">
                  {settings.latitude.toFixed(6)}°N, {settings.longitude.toFixed(6)}°E
                </span>
              </div>
              <iframe
                title={`Bản đồ ${settings.shop_name} Đà Nẵng`}
                src={mapEmbedUrl}
                className="relative z-10 h-full w-full border-0 grayscale-[20%] contrast-[1.05]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              {/* Floating Google Maps Rating Pill */}
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-4 left-4 z-20 inline-flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#0D0B09]/92 px-4 py-2.5 text-xs text-cream shadow-xl backdrop-blur-xl transition hover:border-chestnut/60"
              >
                <span className="flex items-center gap-1 font-mono font-semibold text-chestnut">
                  <Star className="h-3.5 w-3.5 fill-chestnut" />
                  {settings.google_rating.toFixed(1)}
                </span>
                <span className="text-white/25">·</span>
                <span>{settings.google_maps_place_name}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-chestnut" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
