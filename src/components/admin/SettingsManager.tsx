"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import type { SiteSettings, SocialPlatform } from "@/types/database";
import { SocialIcon } from "@/components/ui/SocialIcon";

export function SettingsManager({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [revalidating, setRevalidating] = useState(false);
  const [revalidateMsg, setRevalidateMsg] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setSavedOk(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings);
        setSavedOk(true);
        setTimeout(() => setSavedOk(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRevalidate = async () => {
    setRevalidating(true);
    setRevalidateMsg(null);
    try {
      const res = await fetch("/api/revalidate", { method: "POST" });
      if (res.ok) {
        setRevalidateMsg("Đã làm mới cache SEO & Sitemap thành công!");
        setTimeout(() => setRevalidateMsg(null), 4000);
      }
    } finally {
      setRevalidating(false);
    }
  };

  const addSocialLink = () => {
    setSettings({
      ...settings,
      social_links: [
        ...settings.social_links,
        {
          id: `soc-${Date.now()}`,
          platform: "facebook",
          label: "Facebook Fanpage",
          handle: "@hatdecamera",
          url: "https://facebook.com/",
          is_active: true,
          sort_order: settings.social_links.length + 1,
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
            CÀI ĐẶT CỬA HÀNG · MẠNG XÃ HỘI · SEO TOÀN TRANG
          </span>
          <h1 className="mt-1 text-2xl font-semibold text-cream sm:text-3xl">
            Cấu hình hệ thống & Kênh MXH
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRevalidate}
            disabled={revalidating}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs text-cream hover:border-chestnut/50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-chestnut ${revalidating ? "animate-spin" : ""}`}
            />
            Làm mới Cache SEO
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cream px-6 py-2 text-xs font-semibold text-obsidian hover:bg-chestnut disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : savedOk ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {savedOk ? "Đã lưu cài đặt!" : "Lưu tất cả cài đặt"}
          </button>
        </div>
      </div>

      {revalidateMsg ? (
        <div className="rounded-2xl border border-viewfinder/35 bg-viewfinder/10 px-4 py-3 text-xs text-viewfinder">
          {revalidateMsg}
        </div>
      ) : null}

      {/* 1. DYNAMIC SOCIAL LINKS MANAGER */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-cream">
              Liên kết Mạng Xã Hội (Tự động hiển thị trên Landing Page & Footer)
            </h2>
            <p className="mt-0.5 text-xs text-cream-muted">
              Khi nào shop tạo xong Fanpage Facebook, TikTok, Instagram, Threads...
              chỉ cần dán URL và gạt nút Bật — trang chủ tự hiện ngay!
            </p>
          </div>
          <button
            type="button"
            onClick={addSocialLink}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-chestnut px-4 py-2 text-xs font-semibold text-obsidian hover:bg-cream"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm kênh MXH
          </button>
        </div>

        <div className="space-y-2.5 text-xs">
          {settings.social_links.map((soc, idx) => (
            <div
              key={soc.id}
              className="grid items-center gap-2.5 rounded-2xl border border-white/10 bg-black/30 p-3 md:grid-cols-12"
            >
              <div className="flex items-center gap-2 md:col-span-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-chestnut">
                  <SocialIcon platform={soc.platform} className="h-4 w-4" />
                </span>
                <select
                  value={soc.platform}
                  onChange={(e) => {
                    const next = [...settings.social_links];
                    next[idx] = {
                      ...next[idx],
                      platform: e.target.value as SocialPlatform,
                    };
                    setSettings({ ...settings, social_links: next });
                  }}
                  className="min-w-0 flex-1 truncate rounded-lg border border-white/12 bg-[#120F0C] px-2 py-1.5 text-cream"
                >
                  <option value="zalo">Zalo</option>
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                  <option value="tiktok">TikTok</option>
                  <option value="threads">Threads</option>
                  <option value="youtube">YouTube</option>
                  <option value="google_maps">Google Maps</option>
                  <option value="website">Website khác</option>
                </select>
              </div>

              <input
                type="text"
                value={soc.label}
                onChange={(e) => {
                  const next = [...settings.social_links];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setSettings({ ...settings, social_links: next });
                }}
                placeholder="Tên hiển thị"
                className="rounded-lg border border-white/12 bg-[#120F0C] px-2.5 py-1.5 text-cream md:col-span-2"
              />

              <input
                type="text"
                value={soc.handle}
                onChange={(e) => {
                  const next = [...settings.social_links];
                  next[idx] = { ...next[idx], handle: e.target.value };
                  setSettings({ ...settings, social_links: next });
                }}
                placeholder="@handle hoặc mô tả"
                className="rounded-lg border border-white/12 bg-[#120F0C] px-2.5 py-1.5 font-mono text-cream-muted md:col-span-2"
              />

              <input
                type="url"
                value={soc.url}
                onChange={(e) => {
                  const next = [...settings.social_links];
                  next[idx] = { ...next[idx], url: e.target.value };
                  setSettings({ ...settings, social_links: next });
                }}
                placeholder="https://..."
                className="rounded-lg border border-white/12 bg-[#120F0C] px-2.5 py-1.5 font-mono text-chestnut md:col-span-3"
              />

              <div className="flex items-center justify-end gap-2 md:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={soc.is_active}
                    onChange={(e) => {
                      const next = [...settings.social_links];
                      next[idx] = { ...next[idx], is_active: e.target.checked };
                      setSettings({ ...settings, social_links: next });
                    }}
                  />
                  <span
                    className={
                      soc.is_active ? "text-viewfinder" : "text-cream-muted"
                    }
                  >
                    {soc.is_active ? "Hiện" : "Ẩn"}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      social_links: settings.social_links.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  className="cursor-pointer rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. SHOP IDENTITY & MAPS + 3. GLOBAL SEO & CLOUDFLARE WORKER */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel rounded-3xl p-6 space-y-4 text-xs">
          <h2 className="text-base font-semibold text-cream">
            Thông tin tiệm & Bản đồ Google Maps
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-cream-muted">Tên thương hiệu</label>
              <input
                type="text"
                value={settings.shop_name}
                onChange={(e) =>
                  setSettings({ ...settings, shop_name: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
              />
            </div>
            <div>
              <label className="text-cream-muted">Hotline hiển thị</label>
              <input
                type="text"
                value={settings.phone_display}
                onChange={(e) =>
                  setSettings({ ...settings, phone_display: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
              />
            </div>
          </div>

          <div>
            <label className="text-cream-muted">Địa chỉ đầy đủ</label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) =>
                setSettings({ ...settings, address: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-cream-muted">Giờ mở cửa</label>
              <input
                type="text"
                value={settings.opening_hours}
                onChange={(e) =>
                  setSettings({ ...settings, opening_hours: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
              />
            </div>
            <div>
              <label className="text-cream-muted">Email liên hệ</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) =>
                  setSettings({ ...settings, email: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
              />
            </div>
          </div>

          <div>
            <label className="text-cream-muted">Link Google Maps</label>
            <input
              type="url"
              value={settings.google_maps_url}
              onChange={(e) =>
                setSettings({ ...settings, google_maps_url: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-xs text-chestnut"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="text-cream-muted">Vĩ độ (Lat)</label>
              <input
                type="number"
                step="0.000001"
                value={settings.latitude}
                onChange={(e) =>
                  setSettings({ ...settings, latitude: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-2.5 py-2 font-mono text-xs text-cream"
              />
            </div>
            <div>
              <label className="text-cream-muted">Kinh độ (Lng)</label>
              <input
                type="number"
                step="0.000001"
                value={settings.longitude}
                onChange={(e) =>
                  setSettings({ ...settings, longitude: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-2.5 py-2 font-mono text-xs text-cream"
              />
            </div>
            <div>
              <label className="text-cream-muted">Sao Google</label>
              <input
                type="number"
                step="0.1"
                max="5"
                value={settings.google_rating}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    google_rating: Number(e.target.value),
                  })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-2.5 py-2 font-mono text-xs text-cream"
              />
            </div>
            <div>
              <label className="text-cream-muted">Số review</label>
              <input
                type="number"
                value={settings.google_review_count}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    google_review_count: Number(e.target.value),
                  })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-2.5 py-2 font-mono text-xs text-cream"
              />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-cream">
              SEO Toàn trang & Cloudflare Worker
            </h2>
            <div className="flex gap-2 font-mono text-[10px]">
              <Link
                href="/sitemap.xml"
                target="_blank"
                className="inline-flex items-center gap-1 text-chestnut hover:underline"
              >
                sitemap.xml <ExternalLink className="h-3 w-3" />
              </Link>
              <Link
                href="/robots.txt"
                target="_blank"
                className="inline-flex items-center gap-1 text-chestnut hover:underline"
              >
                robots.txt <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div>
            <label className="text-cream-muted">Tên miền chính thức (Site URL)</label>
            <input
              type="url"
              value={settings.site_url}
              onChange={(e) =>
                setSettings({ ...settings, site_url: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-xs text-cream"
            />
          </div>

          <div>
            <label className="text-cream-muted">SEO Title mặc định trang chủ</label>
            <input
              type="text"
              value={settings.default_seo_title}
              onChange={(e) =>
                setSettings({ ...settings, default_seo_title: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
            />
          </div>

          <div>
            <label className="text-cream-muted">Meta Description mặc định</label>
            <textarea
              rows={2}
              value={settings.default_seo_description}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  default_seo_description: e.target.value,
                })
              }
              className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] p-2.5 text-sm text-cream"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-cream-muted">Google Analytics (GA4 ID)</label>
              <input
                type="text"
                placeholder="G-XXXXXXXXXX"
                value={settings.ga4_measurement_id}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    ga4_measurement_id: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-xs text-cream"
              />
            </div>
            <div>
              <label className="text-cream-muted">Google Search Console Code</label>
              <input
                type="text"
                placeholder="google-site-verification token"
                value={settings.gsc_verification_code}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    gsc_verification_code: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-xs text-cream"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-viewfinder">
                Cloudflare Worker · Thông báo đơn mới
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-cream">
                <input
                  type="checkbox"
                  checked={settings.enable_booking_notifications}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      enable_booking_notifications: e.target.checked,
                    })
                  }
                />
                <span>Bật webhook</span>
              </label>
            </div>
            <input
              type="url"
              placeholder="https://hat-de-camera-worker.your-subdomain.workers.dev"
              value={settings.cloudflare_webhook_url}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  cloudflare_webhook_url: e.target.value,
                })
              }
              className="w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-xs text-chestnut"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
