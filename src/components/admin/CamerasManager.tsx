"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Camera, CameraCategory, CameraStatus } from "@/types/database";
import {
  formatVND,
  getCategoryLabel,
  slugifyVietnamese,
} from "@/lib/utils";

interface CamerasManagerProps {
  initialCameras: Camera[];
}

function createEmptyCamera(sortOrder: number): Partial<Camera> {
  return {
    name: "",
    slug: "",
    brand: "Fujifilm",
    category: "mirrorless",
    tagline: "",
    short_description: "",
    description: "",
    cover_image: "/images/hero-showcase.jpg",
    gallery: [],
    pricing: {
      half_day: 160000,
      daily: 250000,
      two_days: 220000,
      weekly: 1350000,
    },
    deposit_info: "CCCD gắn chip + Cọc nhẹ linh hoạt",
    deposit_amount: 500000,
    quantity: 1,
    status: "available",
    is_featured: true,
    sort_order: sortOrder,
    best_for: ["Du lịch Đà Nẵng", "Chân dung"],
    specs: [
      { label: "Cảm biến", value: "" },
      { label: "Quay video", value: "" },
    ],
    included_accessories: [
      "Body + Lens",
      "2 pin sạc đầy 100%",
      "Thẻ nhớ tốc độ cao",
      "Đầu đọc thẻ sang điện thoại",
    ],
    highlight_exif: "",
    accent_color: "#E89B4F",
    seo_title: "",
    seo_description: "",
    seo_keywords: [],
    og_image: "",
  };
}

export function CamerasManager({ initialCameras }: CamerasManagerProps) {
  const [cameras, setCameras] = useState<Camera[]>(initialCameras);
  const [editing, setEditing] = useState<Partial<Camera> | null>(null);
  const [tab, setTab] = useState<"basic" | "specs" | "seo">("basic");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const openEditor = (cam?: Camera) => {
    setTab("basic");
    setMessage(null);
    setEditing(cam ? JSON.parse(JSON.stringify(cam)) : createEmptyCamera(cameras.length + 1));
  };

  const handleUploadCover = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "cameras");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setEditing((prev) => (prev ? { ...prev, cover_image: data.url } : prev));
      } else {
        setMessage(data.error || "Tải ảnh thất bại.");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/cameras", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Không thể lưu thiết bị.");
      } else {
        const saved = data.camera as Camera;
        setCameras((prev) => {
          const exists = prev.some((c) => c.id === saved.id);
          const next = exists
            ? prev.map((c) => (c.id === saved.id ? saved : c))
            : [...prev, saved];
          return next.sort((a, b) => a.sort_order - b.sort_order);
        });
        setEditing(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Xóa "${name}" khỏi kho máy?`)) return;
    const res = await fetch(`/api/admin/cameras?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCameras((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
            KHO MÁY ẢNH & THIẾT BỊ (MỞ RỘNG KHÔNG GIỚI HẠN)
          </span>
          <h1 className="mt-1 text-2xl font-semibold text-cream sm:text-3xl">
            Quản lý máy ảnh, ống kính & phụ kiện
          </h1>
          <p className="mt-1 text-xs text-cream-muted">
            Thêm máy mới bất cứ lúc nào — tự động lên Landing Page, trang Danh mục
            và Sitemap SEO.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cream px-5 py-2.5 text-xs font-semibold text-obsidian transition hover:bg-chestnut"
        >
          <Plus className="h-4 w-4" />
          Thêm thiết bị mới
        </button>
      </div>

      {/* Camera Cards Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {cameras.map((cam) => (
          <div
            key={cam.id}
            className="glass-panel flex flex-col overflow-hidden rounded-3xl"
          >
            <div className="relative aspect-[16/10] bg-[#0D0B09]">
              <img
                src={cam.cover_image}
                alt={cam.name}
                className="h-full w-full object-cover"
              />
              <span
                className={`absolute top-3 left-3 rounded-full px-2.5 py-1 font-mono text-[10px] backdrop-blur-md ${
                  cam.status === "available"
                    ? "bg-viewfinder/20 text-viewfinder"
                    : cam.status === "maintenance"
                      ? "bg-amber-400/20 text-amber-300"
                      : "bg-black/70 text-cream-muted"
                }`}
              >
                {cam.status === "available"
                  ? `Sẵn sàng · ${cam.quantity} bộ`
                  : cam.status === "maintenance"
                    ? "Bảo trì"
                    : "Đang ẩn"}
              </span>
              <span className="absolute right-3 bottom-3 rounded-full bg-black/80 px-3 py-1 font-mono text-xs font-semibold text-chestnut">
                {formatVND(cam.pricing.daily)}/ngày
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase text-cream-muted">
                    #{cam.sort_order} · {cam.brand} · {getCategoryLabel(cam.category)}
                  </span>
                  <h2 className="text-lg font-semibold text-cream">{cam.name}</h2>
                </div>
                <Link
                  href={`/may-anh/${cam.slug}`}
                  target="_blank"
                  title="Xem trang SEO sản phẩm"
                  className="rounded-lg border border-white/10 p-1.5 text-cream-muted hover:text-chestnut"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
              <p className="mt-1.5 flex-1 text-xs text-cream-muted">
                {cam.tagline}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-4">
                <button
                  type="button"
                  onClick={() => openEditor(cam)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-cream transition hover:bg-chestnut hover:text-obsidian"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Sửa thông tin & SEO
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cam.id, cam.name)}
                  className="cursor-pointer rounded-full p-2 text-rose-400 hover:bg-rose-500/15"
                  aria-label="Xóa thiết bị"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Camera CRUD Drawer Modal */}
      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <form
            onSubmit={handleSave}
            className="glass-panel relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-cream">
                  {editing.id ? `Chỉnh sửa: ${editing.name}` : "Thêm máy ảnh / thiết bị mới"}
                </h2>
                <div className="mt-2 flex gap-2 text-xs">
                  {(
                    [
                      { id: "basic", label: "1. Thông tin & Giá" },
                      { id: "specs", label: "2. Thông số & Phụ kiện" },
                      { id: "seo", label: "3. SEO Sản phẩm" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className={`cursor-pointer rounded-full px-3 py-1 transition ${
                        tab === t.id
                          ? "bg-chestnut font-semibold text-obsidian"
                          : "bg-white/[0.05] text-cream-muted hover:text-cream"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/12 text-cream-muted hover:text-cream"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6 text-xs">
              {message ? (
                <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-rose-200">
                  {message}
                </div>
              ) : null}

              {tab === "basic" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-cream-muted">Tên máy / thiết bị *</label>
                    <input
                      type="text"
                      required
                      value={editing.name || ""}
                      onChange={(e) => {
                        const name = e.target.value;
                        setEditing((prev) =>
                          prev
                            ? {
                                ...prev,
                                name,
                                slug: prev.id ? prev.slug : slugifyVietnamese(name),
                              }
                            : prev
                        );
                      }}
                      placeholder="VD: Sony ZV-E10 Mark II"
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                    />
                  </div>
                  <div>
                    <label className="block text-cream-muted">URL Slug SEO</label>
                    <input
                      type="text"
                      value={editing.slug || ""}
                      onChange={(e) =>
                        setEditing({ ...editing, slug: slugifyVietnamese(e.target.value) })
                      }
                      placeholder="sony-zv-e10-mark-ii"
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                    />
                  </div>
                  <div>
                    <label className="block text-cream-muted">Thương hiệu</label>
                    <input
                      type="text"
                      value={editing.brand || ""}
                      onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
                      placeholder="Fujifilm / Canon / DJI / Sony"
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                    />
                  </div>
                  <div>
                    <label className="block text-cream-muted">Phân loại</label>
                    <select
                      value={editing.category || "mirrorless"}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          category: e.target.value as CameraCategory,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                    >
                      <option value="mirrorless">Mirrorless</option>
                      <option value="vlog-gimbal">Vlog & Gimbal</option>
                      <option value="lens">Ống kính (Lens)</option>
                      <option value="accessory">Phụ kiện quay chụp</option>
                    </select>
                  </div>

                  {/* Cover Image + Upload */}
                  <div className="sm:col-span-2">
                    <label className="block text-cream-muted">Ảnh đại diện sản phẩm</label>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                      <img
                        src={editing.cover_image || "/images/hero-showcase.jpg"}
                        alt="Preview"
                        className="h-16 w-24 rounded-xl border border-white/10 object-cover"
                      />
                      <input
                        type="text"
                        value={editing.cover_image || ""}
                        onChange={(e) =>
                          setEditing({ ...editing, cover_image: e.target.value })
                        }
                        placeholder="/images/camera-fujifilm-xt3.jpg hoặc URL ảnh"
                        className="flex-1 rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-xs text-cream"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-chestnut/40 bg-chestnut/15 px-3.5 py-2 text-xs font-medium text-chestnut hover:bg-chestnut/25">
                        {uploading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        Tải ảnh lên
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadCover(f);
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-cream-muted">Câu mô tả ngắn nổi bật (Tagline)</label>
                    <input
                      type="text"
                      value={editing.tagline || ""}
                      onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-cream-muted">Mô tả tóm tắt (hiển thị trên card)</label>
                    <textarea
                      rows={2}
                      value={editing.short_description || ""}
                      onChange={(e) =>
                        setEditing({ ...editing, short_description: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] p-3 text-sm text-cream"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-cream-muted">Mô tả chi tiết</label>
                    <textarea
                      rows={3}
                      value={editing.description || ""}
                      onChange={(e) =>
                        setEditing({ ...editing, description: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] p-3 text-sm text-cream"
                    />
                  </div>

                  {/* Pricing 4 Tiers */}
                  <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:grid-cols-4">
                    <div>
                      <label className="block text-cream-muted">Giá theo buổi (đ)</label>
                      <input
                        type="number"
                        value={editing.pricing?.half_day || 0}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            pricing: {
                              ...editing.pricing!,
                              half_day: Number(e.target.value),
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                      />
                    </div>
                    <div>
                      <label className="block text-chestnut">Giá 1 ngày (đ)</label>
                      <input
                        type="number"
                        value={editing.pricing?.daily || 0}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            pricing: {
                              ...editing.pricing!,
                              daily: Number(e.target.value),
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-chestnut/40 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                      />
                    </div>
                    <div>
                      <label className="block text-cream-muted">Giá từ 2+ ngày (đ/ng)</label>
                      <input
                        type="number"
                        value={editing.pricing?.two_days || 0}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            pricing: {
                              ...editing.pricing!,
                              two_days: Number(e.target.value),
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                      />
                    </div>
                    <div>
                      <label className="block text-cream-muted">Giá tuần 7 ngày (đ)</label>
                      <input
                        type="number"
                        value={editing.pricing?.weekly || 0}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            pricing: {
                              ...editing.pricing!,
                              weekly: Number(e.target.value),
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-cream-muted">Tiền cọc tham khảo (đ)</label>
                    <input
                      type="number"
                      value={editing.deposit_amount || 0}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          deposit_amount: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-cream-muted">Số lượng máy</label>
                      <input
                        type="number"
                        min={1}
                        value={editing.quantity || 1}
                        onChange={(e) =>
                          setEditing({ ...editing, quantity: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                      />
                    </div>
                    <div>
                      <label className="block text-cream-muted">Thứ tự</label>
                      <input
                        type="number"
                        value={editing.sort_order || 1}
                        onChange={(e) =>
                          setEditing({ ...editing, sort_order: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                      />
                    </div>
                    <div>
                      <label className="block text-cream-muted">Trạng thái</label>
                      <select
                        value={editing.status || "available"}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            status: e.target.value as CameraStatus,
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-2 py-2 text-xs text-cream"
                      >
                        <option value="available">Sẵn sàng</option>
                        <option value="maintenance">Bảo trì</option>
                        <option value="hidden">Ẩn</option>
                      </select>
                    </div>
                  </div>
                </div>
              ) : null}

              {tab === "specs" ? (
                <div className="space-y-5">
                  <div>
                    <label className="block text-cream-muted">
                      Dòng EXIF hiển thị trên góc ảnh (VD: 26.1MP · X-TRANS IV · 4K60)
                    </label>
                    <input
                      type="text"
                      value={editing.highlight_exif || ""}
                      onChange={(e) =>
                        setEditing({ ...editing, highlight_exif: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-sm text-cream"
                    />
                  </div>

                  <div>
                    <label className="block text-cream-muted">
                      Phù hợp nhất cho (ngăn cách bằng dấu phẩy)
                    </label>
                    <input
                      type="text"
                      value={(editing.best_for || []).join(", ")}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          best_for: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-cream-muted">Bảng thông số kỹ thuật</label>
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            specs: [...(editing.specs || []), { label: "", value: "" }],
                          })
                        }
                        className="cursor-pointer text-chestnut hover:underline"
                      >
                        + Thêm dòng thông số
                      </button>
                    </div>
                    <div className="mt-2 space-y-2">
                      {(editing.specs || []).map((spec, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Tên (VD: Cảm biến)"
                            value={spec.label}
                            onChange={(e) => {
                              const next = [...(editing.specs || [])];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setEditing({ ...editing, specs: next });
                            }}
                            className="w-1/3 rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-cream"
                          />
                          <input
                            type="text"
                            placeholder="Giá trị (VD: APS-C 26.1MP)"
                            value={spec.value}
                            onChange={(e) => {
                              const next = [...(editing.specs || [])];
                              next[idx] = { ...next[idx], value: e.target.value };
                              setEditing({ ...editing, specs: next });
                            }}
                            className="flex-1 rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-cream"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = (editing.specs || []).filter((_, i) => i !== idx);
                              setEditing({ ...editing, specs: next });
                            }}
                            className="cursor-pointer rounded-xl border border-white/10 px-2.5 text-rose-400"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-cream-muted">
                      Phụ kiện tặng kèm sẵn trong bộ (mỗi dòng 1 món)
                    </label>
                    <textarea
                      rows={5}
                      value={(editing.included_accessories || []).join("\n")}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          included_accessories: e.target.value
                            .split("\n")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] p-3 text-sm text-cream"
                    />
                  </div>
                </div>
              ) : null}

              {tab === "seo" ? (
                <div className="space-y-4">
                  {/* Live Google Preview */}
                  <div className="rounded-2xl border border-white/10 bg-[#121214] p-4">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-cream-muted">
                      XEM TRƯỚC GOOGLE SEARCH (SERP)
                    </span>
                    <div className="mt-2 font-sans">
                      <div className="text-xs text-emerald-400">
                        hatdecamera.vn › may-anh › {editing.slug || "ten-may"}
                      </div>
                      <div className="mt-0.5 text-base font-medium text-sky-400">
                        {editing.seo_title || `Thuê ${editing.name || "..."} Đà Nẵng | Hạt Dẻ Camera`}
                      </div>
                      <div className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {editing.seo_description || editing.short_description || "Nhập mô tả Meta Description chuẩn SEO..."}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-cream-muted">SEO Title (nên 45–65 ký tự)</label>
                    <input
                      type="text"
                      value={editing.seo_title || ""}
                      onChange={(e) =>
                        setEditing({ ...editing, seo_title: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                    />
                  </div>
                  <div>
                    <label className="block text-cream-muted">Meta Description (nên 120–160 ký tự)</label>
                    <textarea
                      rows={3}
                      value={editing.seo_description || ""}
                      onChange={(e) =>
                        setEditing({ ...editing, seo_description: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] p-3 text-sm text-cream"
                    />
                  </div>
                  <div>
                    <label className="block text-cream-muted">
                      Từ khóa SEO (ngăn cách dấu phẩy)
                    </label>
                    <input
                      type="text"
                      value={(editing.seo_keywords || []).join(", ")}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          seo_keywords: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-sm text-cream"
                    />
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-white/10 px-6 py-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-full border border-white/15 px-5 py-2 text-xs text-cream"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cream px-6 py-2 text-xs font-semibold text-obsidian hover:bg-chestnut disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Lưu thiết bị
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
