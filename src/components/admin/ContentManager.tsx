"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { LandingContent } from "@/types/database";

export function ContentManager({
  initialContent,
}: {
  initialContent: LandingContent;
}) {
  const [content, setContent] = useState<LandingContent>(initialContent);
  const [activeTab, setActiveTab] = useState<
    "hero" | "story" | "addons" | "reviews" | "faqs"
  >("hero");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSavedNotice(false);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      if (res.ok) {
        const data = await res.json();
        setContent(data.content);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
            TRÌNH CHỈNH SỬA LANDING PAGE KHÔNG CẦN CODE
          </span>
          <h1 className="mt-1 text-2xl font-semibold text-cream sm:text-3xl">
            Chỉnh sửa nội dung trang chủ
          </h1>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cream px-6 py-2.5 text-xs font-semibold text-obsidian transition hover:bg-chestnut disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : savedNotice ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {savedNotice ? "Đã lưu lên trang chủ!" : "Lưu toàn bộ thay đổi"}
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "hero", label: "Hero & CTA cuối" },
            { id: "story", label: "Điểm mạnh & Quy trình" },
            { id: "addons", label: "Phụ kiện thuê thêm" },
            { id: "reviews", label: "Đánh giá khách" },
            { id: "faqs", label: "Câu hỏi FAQ" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition ${
              activeTab === t.id
                ? "bg-chestnut text-obsidian"
                : "border border-white/10 bg-white/[0.03] text-cream-muted hover:text-cream"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* HERO + FINAL CTA */}
      {activeTab === "hero" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-panel rounded-3xl p-6 space-y-4 text-xs">
            <h2 className="text-base font-semibold text-cream">
              Khối Hero (Đầu trang)
            </h2>
            <div>
              <label className="text-cream-muted">Dòng thông báo xanh phía trên</label>
              <input
                type="text"
                value={content.hero.announcement_badge}
                onChange={(e) =>
                  setContent({
                    ...content,
                    hero: { ...content.hero, announcement_badge: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-cream-muted">Tiêu đề chính (Sans)</label>
                <input
                  type="text"
                  value={content.hero.headline_prefix}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, headline_prefix: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                />
              </div>
              <div>
                <label className="text-chestnut">Chữ nghiêng nổi bật (Italic Serif)</label>
                <input
                  type="text"
                  value={content.hero.headline_italic}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, headline_italic: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-chestnut/40 bg-[#120F0C] px-3 py-2 font-serif text-sm italic text-chestnut"
                />
              </div>
            </div>
            <div>
              <label className="text-cream-muted">Đoạn mô tả dưới tiêu đề</label>
              <textarea
                rows={3}
                value={content.hero.subtitle}
                onChange={(e) =>
                  setContent({
                    ...content,
                    hero: { ...content.hero, subtitle: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] p-3 text-sm text-cream"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-cream-muted">Nút CTA chính</label>
                <input
                  type="text"
                  value={content.hero.primary_cta_label}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, primary_cta_label: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                />
              </div>
              <div>
                <label className="text-cream-muted">Nút CTA phụ</label>
                <input
                  type="text"
                  value={content.hero.secondary_cta_label}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, secondary_cta_label: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                />
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 space-y-4 text-xs">
            <h2 className="text-base font-semibold text-cream">
              Khối CTA cuối trang & Chính sách cọc
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-cream-muted">Tiêu đề CTA (phần 1)</label>
                <input
                  type="text"
                  value={content.final_cta.headline_prefix}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      final_cta: {
                        ...content.final_cta,
                        headline_prefix: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                />
              </div>
              <div>
                <label className="text-chestnut">Tiêu đề CTA (chữ nghiêng)</label>
                <input
                  type="text"
                  value={content.final_cta.headline_italic}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      final_cta: {
                        ...content.final_cta,
                        headline_italic: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-chestnut/40 bg-[#120F0C] px-3 py-2 font-serif text-sm italic text-chestnut"
                />
              </div>
            </div>
            <div>
              <label className="text-cream-muted">Mô tả CTA cuối</label>
              <textarea
                rows={2}
                value={content.final_cta.subtitle}
                onChange={(e) =>
                  setContent({
                    ...content,
                    final_cta: { ...content.final_cta, subtitle: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] p-3 text-sm text-cream"
              />
            </div>
            <div>
              <label className="text-cream-muted">Tóm tắt chính sách đặt cọc (ở bảng tính giá)</label>
              <textarea
                rows={3}
                value={content.deposit_policy_summary}
                onChange={(e) =>
                  setContent({
                    ...content,
                    deposit_policy_summary: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] p-3 text-sm text-cream"
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* STORY / WHY US / POSTCARD */}
      {activeTab === "story" ? (
        <div className="space-y-6 text-xs">
          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-cream">
              Thẻ Bưu Thiếp Đà Nẵng (Postcard)
            </h2>
            <input
              type="text"
              value={content.postcard_title}
              onChange={(e) =>
                setContent({ ...content, postcard_title: e.target.value })
              }
              className="w-full rounded-xl border border-white/12 bg-[#120F0C] px-3.5 py-2.5 text-sm text-cream"
            />
            <textarea
              rows={2}
              value={content.postcard_note}
              onChange={(e) =>
                setContent({ ...content, postcard_note: e.target.value })
              }
              className="w-full rounded-xl border border-white/12 bg-[#120F0C] p-3 text-sm text-cream"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {content.why_us.map((item, idx) => (
              <div key={item.id} className="glass-panel rounded-3xl p-5 space-y-3">
                <input
                  type="text"
                  value={item.eyebrow}
                  onChange={(e) => {
                    const next = [...content.why_us];
                    next[idx] = { ...next[idx], eyebrow: e.target.value };
                    setContent({ ...content, why_us: next });
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#120F0C] px-2.5 py-1.5 font-mono text-[11px] text-chestnut"
                />
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...content.why_us];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setContent({ ...content, why_us: next });
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#120F0C] px-2.5 py-1.5 text-sm font-medium text-cream"
                />
                <textarea
                  rows={3}
                  value={item.description}
                  onChange={(e) => {
                    const next = [...content.why_us];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setContent({ ...content, why_us: next });
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#120F0C] p-2.5 text-xs text-cream-muted"
                />
                <input
                  type="text"
                  value={item.metric}
                  onChange={(e) => {
                    const next = [...content.why_us];
                    next[idx] = { ...next[idx], metric: e.target.value };
                    setContent({ ...content, why_us: next });
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#120F0C] px-2.5 py-1.5 font-mono text-xs text-viewfinder"
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* ADD-ONS CATALOG */}
      {activeTab === "addons" ? (
        <div className="glass-panel rounded-3xl p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-cream">
                Danh mục Phụ kiện & Dịch vụ cộng thêm (trong bảng tính giá)
              </h2>
              <p className="text-cream-muted">
                Khách có thể tick chọn thêm mic, tripod, thẻ nhớ, giao tận khách sạn...
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setContent({
                  ...content,
                  addons_catalog: [
                    ...content.addons_catalog,
                    {
                      id: `addon-${Date.now()}`,
                      name: "Phụ kiện mới",
                      price_per_day: 50000,
                      flat_fee: false,
                    },
                  ],
                })
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-chestnut px-3.5 py-1.5 font-semibold text-obsidian"
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm phụ kiện
            </button>
          </div>

          <div className="space-y-2.5">
            {content.addons_catalog.map((addon, idx) => (
              <div
                key={addon.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-black/30 p-3"
              >
                <input
                  type="text"
                  value={addon.name}
                  onChange={(e) => {
                    const next = [...content.addons_catalog];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setContent({ ...content, addons_catalog: next });
                  }}
                  className="min-w-[220px] flex-1 rounded-xl border border-white/10 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                />
                <input
                  type="number"
                  value={addon.price_per_day}
                  onChange={(e) => {
                    const next = [...content.addons_catalog];
                    next[idx] = {
                      ...next[idx],
                      price_per_day: Number(e.target.value),
                    };
                    setContent({ ...content, addons_catalog: next });
                  }}
                  className="w-32 rounded-xl border border-white/10 bg-[#120F0C] px-3 py-2 font-mono text-sm text-chestnut"
                />
                <label className="flex items-center gap-1.5 text-cream-muted">
                  <input
                    type="checkbox"
                    checked={Boolean(addon.flat_fee)}
                    onChange={(e) => {
                      const next = [...content.addons_catalog];
                      next[idx] = { ...next[idx], flat_fee: e.target.checked };
                      setContent({ ...content, addons_catalog: next });
                    }}
                  />
                  Tính trọn gói (1 lần)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      addons_catalog: content.addons_catalog.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  className="cursor-pointer rounded-lg p-2 text-rose-400 hover:bg-rose-500/15"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TESTIMONIALS */}
      {activeTab === "reviews" ? (
        <div className="glass-panel rounded-3xl p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-cream">
              Đánh giá từ khách hàng
            </h2>
            <button
              type="button"
              onClick={() =>
                setContent({
                  ...content,
                  testimonials: [
                    ...content.testimonials,
                    {
                      id: `rev-${Date.now()}`,
                      customer_name: "Khách hàng mới",
                      role: "Du lịch Đà Nẵng",
                      camera_used: "DJI Osmo Pocket 4",
                      rating: 5,
                      quote: "Máy đẹp, phục vụ nhiệt tình!",
                      date_label: "Đánh giá trên Google Maps",
                    },
                  ],
                })
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-chestnut px-3.5 py-1.5 font-semibold text-obsidian"
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm đánh giá
            </button>
          </div>
          <div className="space-y-3">
            {content.testimonials.map((t, idx) => (
              <div
                key={t.id}
                className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={t.customer_name}
                    onChange={(e) => {
                      const next = [...content.testimonials];
                      next[idx] = { ...next[idx], customer_name: e.target.value };
                      setContent({ ...content, testimonials: next });
                    }}
                    placeholder="Tên khách"
                    className="rounded-xl border border-white/10 bg-[#120F0C] px-3 py-2 text-cream"
                  />
                  <input
                    type="text"
                    value={t.role}
                    onChange={(e) => {
                      const next = [...content.testimonials];
                      next[idx] = { ...next[idx], role: e.target.value };
                      setContent({ ...content, testimonials: next });
                    }}
                    placeholder="Chuyến đi / Vai trò"
                    className="rounded-xl border border-white/10 bg-[#120F0C] px-3 py-2 text-cream"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={t.camera_used}
                      onChange={(e) => {
                        const next = [...content.testimonials];
                        next[idx] = { ...next[idx], camera_used: e.target.value };
                        setContent({ ...content, testimonials: next });
                      }}
                      placeholder="Máy đã thuê"
                      className="flex-1 rounded-xl border border-white/10 bg-[#120F0C] px-3 py-2 text-chestnut"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setContent({
                          ...content,
                          testimonials: content.testimonials.filter((_, i) => i !== idx),
                        })
                      }
                      className="cursor-pointer rounded-xl border border-rose-500/20 px-2.5 text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={t.quote}
                  onChange={(e) => {
                    const next = [...content.testimonials];
                    next[idx] = { ...next[idx], quote: e.target.value };
                    setContent({ ...content, testimonials: next });
                  }}
                  className="w-full rounded-xl border border-white/10 bg-[#120F0C] p-2.5 text-cream"
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* FAQS */}
      {activeTab === "faqs" ? (
        <div className="glass-panel rounded-3xl p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-cream">
                Câu hỏi thường gặp (Tự xuất Schema FAQPage cho Google SEO)
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                setContent({
                  ...content,
                  faqs: [
                    ...content.faqs,
                    {
                      id: `faq-${Date.now()}`,
                      question: "Câu hỏi mới?",
                      answer: "Câu trả lời chi tiết...",
                    },
                  ],
                })
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-chestnut px-3.5 py-1.5 font-semibold text-obsidian"
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm câu hỏi
            </button>
          </div>
          <div className="space-y-3">
            {content.faqs.map((f, idx) => (
              <div
                key={f.id}
                className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-2.5"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={f.question}
                    onChange={(e) => {
                      const next = [...content.faqs];
                      next[idx] = { ...next[idx], question: e.target.value };
                      setContent({ ...content, faqs: next });
                    }}
                    className="flex-1 rounded-xl border border-white/10 bg-[#120F0C] px-3 py-2 text-sm font-medium text-cream"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setContent({
                        ...content,
                        faqs: content.faqs.filter((_, i) => i !== idx),
                      })
                    }
                    className="cursor-pointer rounded-xl border border-rose-500/20 px-2.5 text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={f.answer}
                  onChange={(e) => {
                    const next = [...content.faqs];
                    next[idx] = { ...next[idx], answer: e.target.value };
                    setContent({ ...content, faqs: next });
                  }}
                  className="w-full rounded-xl border border-white/10 bg-[#120F0C] p-2.5 text-cream-muted"
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
