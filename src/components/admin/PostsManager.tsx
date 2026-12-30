"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bold,
  CheckCircle2,
  Eye,
  ExternalLink,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Loader2,
  Pencil,
  Plus,
  Quote,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Camera, Post, PostStatus } from "@/types/database";
import { analyzePostSeo } from "@/lib/seo";
import { formatVietnameseDate, slugifyVietnamese } from "@/lib/utils";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";

interface PostsManagerProps {
  initialPosts: Post[];
  cameras: Camera[];
  siteUrl: string;
}

function createEmptyPost(): Partial<Post> {
  return {
    title: "",
    slug: "",
    excerpt: "",
    content: "## Mở đầu\n\nViết nội dung hữu ích tại đây...\n\n### Điểm nổi bật\n\n- Mục 1\n- Mục 2\n",
    cover_image: "/images/hero-showcase.jpg",
    cover_alt: "",
    category: "Kinh nghiệm thuê máy",
    tags: ["Đà Nẵng", "Thuê máy ảnh"],
    author_name: "Hạt Dẻ Camera",
    status: "draft",
    is_featured: false,
    related_camera_ids: [],
    focus_keyword: "",
    seo_title: "",
    seo_description: "",
    canonical_url: "",
    og_image: "",
    noindex: false,
  };
}

export function PostsManager({
  initialPosts,
  cameras,
  siteUrl,
}: PostsManagerProps) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [editing, setEditing] = useState<Partial<Post> | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const seoReport = useMemo(() => {
    if (!editing) return null;
    return analyzePostSeo({
      title: editing.title || "",
      slug: editing.slug || "",
      content: editing.content || "",
      focus_keyword: editing.focus_keyword || "",
      seo_title: editing.seo_title || "",
      seo_description: editing.seo_description || "",
      cover_image: editing.cover_image || "",
      cover_alt: editing.cover_alt || "",
    });
  }, [editing]);

  const insertSnippet = (before: string, after = "", placeholder = "") => {
    const el = textareaRef.current;
    if (!editing || !el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const current = editing.content || "";
    const selected = current.slice(start, end) || placeholder;
    const next =
      current.slice(0, start) + before + selected + after + current.slice(end);
    setEditing({ ...editing, content: next });
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(
        start + before.length,
        start + before.length + selected.length
      );
    }, 0);
  };

  const handleUploadImage = async (file: File, target: "cover" | "inline") => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "blog");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        if (target === "cover") {
          setEditing((prev) => (prev ? { ...prev, cover_image: data.url } : prev));
        } else {
          insertSnippet(`\n![Mô tả ảnh SEO](${data.url})\n`);
        }
      } else {
        setError(data.error || "Tải ảnh thất bại.");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (overrideStatus?: PostStatus) => {
    if (!editing) return;
    setSaving(true);
    setError(null);

    try {
      const payload = {
        ...editing,
        status: overrideStatus || editing.status || "draft",
      };
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Lỗi lưu bài viết.");
      } else {
        const saved = data.post as Post;
        setPosts((prev) => {
          const exists = prev.some((p) => p.id === saved.id);
          return exists
            ? prev.map((p) => (p.id === saved.id ? saved : p))
            : [saved, ...prev];
        });
        setEditing(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Xóa vĩnh viễn bài viết "${title}"?`)) return;
    const res = await fetch(`/api/admin/posts?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const toggleRelatedCamera = (cameraId: string) => {
    if (!editing) return;
    const curr = editing.related_camera_ids || [];
    const next = curr.includes(cameraId)
      ? curr.filter((id) => id !== cameraId)
      : [...curr, cameraId];
    setEditing({ ...editing, related_camera_ids: next });
  };

  // WordPress-style Fullscreen Editor Mode
  if (editing) {
    const cleanDomain = siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
    return (
      <div className="space-y-5">
        {/* Top Editor Action Bar */}
        <div className="glass-panel sticky top-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/12 text-cream-muted hover:text-cream"
              title="Quay lại danh sách"
            >
              <X className="h-4 w-4" />
            </button>
            <div>
              <span className="block text-sm font-semibold text-cream">
                {editing.id ? "Chỉnh sửa bài viết SEO" : "Viết bài SEO mới"}
              </span>
              <span className="block font-mono text-[10px] text-cream-muted">
                Trạng thái:{" "}
                <strong className="text-chestnut">
                  {editing.status === "published" ? "Đã xuất bản" : "Bản nháp"}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewMode((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition ${
                previewMode
                  ? "border-chestnut bg-chestnut/15 text-chestnut"
                  : "border-white/12 text-cream-muted hover:text-cream"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              {previewMode ? "Quay lại soạn thảo" : "Xem trước bài viết"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("draft")}
              className="cursor-pointer rounded-full border border-white/15 px-4 py-1.5 text-xs text-cream hover:bg-white/[0.06]"
            >
              Lưu nháp
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("published")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cream px-5 py-1.5 text-xs font-semibold text-obsidian hover:bg-chestnut disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Xuất bản ngay
            </button>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-200">
            {error}
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Main Writing Canvas (8 cols) */}
          <div className="space-y-4 lg:col-span-8">
            <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-cream-muted">
                  Tiêu đề bài viết (H1) *
                </label>
                <input
                  type="text"
                  value={editing.title || ""}
                  onChange={(e) => {
                    const title = e.target.value;
                    setEditing((prev) =>
                      prev
                        ? {
                            ...prev,
                            title,
                            slug: prev.id ? prev.slug : slugifyVietnamese(title),
                            seo_title: prev.seo_title ? prev.seo_title : title,
                          }
                        : prev
                    );
                  }}
                  placeholder="VD: Kinh nghiệm thuê DJI Pocket 4 Đà Nẵng quay đẹp không rung..."
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] px-4 py-3 text-lg font-semibold text-cream outline-none focus:border-chestnut"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-cream-muted">
                    Đường dẫn (Permalink Slug)
                  </label>
                  <div className="mt-1 flex items-center rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 font-mono text-xs">
                    <span className="text-cream-muted">/blog/</span>
                    <input
                      type="text"
                      value={editing.slug || ""}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          slug: slugifyVietnamese(e.target.value),
                        })
                      }
                      className="flex-1 bg-transparent text-chestnut outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-cream-muted">
                    Chuyên mục
                  </label>
                  <input
                    type="text"
                    value={editing.category || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                    placeholder="Kinh nghiệm thuê máy / Góc ảnh & Preset"
                    className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-xs text-cream outline-none focus:border-chestnut"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-cream-muted">
                  Đoạn tóm tắt (Excerpt)
                </label>
                <textarea
                  rows={2}
                  value={editing.excerpt || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, excerpt: e.target.value })
                  }
                  placeholder="Tóm tắt ngắn hiển thị ở danh sách Blog và trang chủ..."
                  className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] p-3 text-xs text-cream outline-none focus:border-chestnut"
                />
              </div>

              {/* WordPress-style Formatting Toolbar */}
              {!previewMode ? (
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-black/40 p-1.5">
                    <button
                      type="button"
                      onClick={() => insertSnippet("\n## ", "\n", "Tiêu đề mục H2")}
                      className="cursor-pointer rounded-lg p-1.5 text-cream-muted hover:bg-white/10 hover:text-cream"
                      title="Tiêu đề H2"
                    >
                      <Heading2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet("\n### ", "\n", "Tiêu đề phụ H3")}
                      className="cursor-pointer rounded-lg p-1.5 text-cream-muted hover:bg-white/10 hover:text-cream"
                      title="Tiêu đề H3"
                    >
                      <Heading3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet("**", "**", "chữ in đậm")}
                      className="cursor-pointer rounded-lg p-1.5 text-cream-muted hover:bg-white/10 hover:text-cream"
                      title="In đậm"
                    >
                      <Bold className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet("*", "*", "chữ in nghiêng")}
                      className="cursor-pointer rounded-lg p-1.5 text-cream-muted hover:bg-white/10 hover:text-cream"
                      title="In nghiêng"
                    >
                      <Italic className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet("\n- ", "", "Nội dung danh sách")}
                      className="cursor-pointer rounded-lg p-1.5 text-cream-muted hover:bg-white/10 hover:text-cream"
                      title="Danh sách gạch đầu dòng"
                    >
                      <List className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet("\n1. ", "", "Bước đầu tiên")}
                      className="cursor-pointer rounded-lg p-1.5 text-cream-muted hover:bg-white/10 hover:text-cream"
                      title="Danh sách đánh số"
                    >
                      <ListOrdered className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet("\n> **Mẹo nhỏ:** ", "\n", "Ghi chú nổi bật")}
                      className="cursor-pointer rounded-lg p-1.5 text-cream-muted hover:bg-white/10 hover:text-cream"
                      title="Khung trích dẫn / Callout"
                    >
                      <Quote className="h-4 w-4" />
                    </button>
                    <label
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-chestnut hover:bg-chestnut/15"
                      title="Chèn ảnh vào bài viết"
                    >
                      {uploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-4 w-4" />
                      )}
                      <span>Chèn ảnh</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadImage(f, "inline");
                        }}
                      />
                    </label>
                  </div>

                  <textarea
                    ref={textareaRef}
                    rows={18}
                    value={editing.content || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, content: e.target.value })
                    }
                    placeholder="Viết bài bằng Markdown chuẩn SEO (dùng ## cho H2, ### cho H3, **đậm**, > trích dẫn)..."
                    className="w-full rounded-2xl border border-white/12 bg-[#120F0C] p-4 font-mono text-xs leading-relaxed text-cream outline-none focus:border-chestnut"
                  />
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-[#0D0B09] p-6">
                  <MarkdownRenderer content={editing.content || ""} />
                </div>
              )}
            </div>
          </div>

          {/* Right Yoast-Style SEO & Media Sidebar (4 cols) */}
          <div className="space-y-4 lg:col-span-4">
            {/* Yoast-Style SEO Analyzer */}
            <div className="glass-panel rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-chestnut">
                  TRỢ LÝ SEO (KIỂU YOAST)
                </span>
                {seoReport ? (
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                      seoReport.score >= 80
                        ? "bg-viewfinder/20 text-viewfinder"
                        : seoReport.score >= 55
                          ? "bg-amber-400/20 text-amber-300"
                          : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {seoReport.score}/100 · {seoReport.grade}
                  </span>
                ) : null}
              </div>

              {/* Google SERP Preview */}
              <div className="rounded-2xl border border-white/10 bg-[#121214] p-3.5 text-xs">
                <div className="truncate text-[11px] text-emerald-400">
                  {cleanDomain} › blog › {editing.slug || "url-bai-viet"}
                </div>
                <div className="mt-0.5 line-clamp-2 text-sm font-medium text-sky-400">
                  {editing.seo_title || editing.title || "Tiêu đề hiển thị trên Google"}
                </div>
                <div className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-zinc-400">
                  {editing.seo_description ||
                    editing.excerpt ||
                    "Mô tả Meta Description giúp khách du lịch Đà Nẵng bấm vào bài viết của shop..."}
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-cream-muted">
                  Từ khóa trọng tâm (Focus Keyword)
                </label>
                <input
                  type="text"
                  value={editing.focus_keyword || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, focus_keyword: e.target.value })
                  }
                  placeholder="VD: thuê dji pocket 4 đà nẵng"
                  className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-xs text-cream outline-none focus:border-chestnut"
                />
              </div>

              <div>
                <label className="block text-[11px] text-cream-muted">
                  SEO Title ({(editing.seo_title || editing.title || "").length}/65)
                </label>
                <input
                  type="text"
                  value={editing.seo_title || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, seo_title: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-xs text-cream outline-none focus:border-chestnut"
                />
              </div>

              <div>
                <label className="block text-[11px] text-cream-muted">
                  Meta Description ({(editing.seo_description || "").length}/160)
                </label>
                <textarea
                  rows={3}
                  value={editing.seo_description || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, seo_description: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] p-2.5 text-xs text-cream outline-none focus:border-chestnut"
                />
              </div>

              {/* Checklist */}
              {seoReport ? (
                <div className="space-y-2 border-t border-white/[0.08] pt-3">
                  {seoReport.checks.map((c) => (
                    <div key={c.id} className="flex items-start gap-2 text-[11px]">
                      {c.status === "pass" ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-viewfinder" />
                      ) : (
                        <AlertCircle
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            c.status === "warn" ? "text-amber-300" : "text-rose-400"
                          }`}
                        />
                      )}
                      <div>
                        <strong className="text-cream">{c.label}</strong>
                        <p className="text-cream-muted">{c.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Cover Image & Tags & Related Cameras */}
            <div className="glass-panel rounded-3xl p-5 space-y-4 text-xs">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-cream-muted">
                  Ảnh đại diện (Featured Image)
                </label>
                <img
                  src={editing.cover_image || "/images/hero-showcase.jpg"}
                  alt="Cover preview"
                  className="mt-2 aspect-[16/9] w-full rounded-2xl border border-white/10 object-cover"
                />
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={editing.cover_image || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, cover_image: e.target.value })
                    }
                    className="flex-1 rounded-xl border border-white/12 bg-[#120F0C] px-2.5 py-1.5 font-mono text-[11px] text-cream"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-chestnut/40 bg-chestnut/15 px-3 py-1.5 text-chestnut">
                    <Upload className="h-3.5 w-3.5" />
                    Tải
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadImage(f, "cover");
                      }}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={editing.cover_alt || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, cover_alt: e.target.value })
                  }
                  placeholder="Thẻ Alt SEO mô tả ảnh đại diện..."
                  className="mt-2 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-xs text-cream"
                />
              </div>

              <div>
                <label className="block text-[11px] text-cream-muted">
                  Thẻ Tags (ngăn cách dấu phẩy)
                </label>
                <input
                  type="text"
                  value={(editing.tags || []).join(", ")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      tags: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3 py-2 text-xs text-cream"
                />
              </div>

              <div>
                <span className="block text-[11px] text-cream-muted">
                  Gợi ý máy thuê trong bài viết
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {cameras.map((cam) => {
                    const checked = (editing.related_camera_ids || []).includes(cam.id);
                    return (
                      <button
                        key={cam.id}
                        type="button"
                        onClick={() => toggleRelatedCamera(cam.id)}
                        className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] transition ${
                          checked
                            ? "border-chestnut bg-chestnut/20 text-chestnut"
                            : "border-white/10 text-cream-muted"
                        }`}
                      >
                        {cam.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2 text-cream-muted">
                <input
                  type="checkbox"
                  checked={Boolean(editing.noindex)}
                  onChange={(e) =>
                    setEditing({ ...editing, noindex: e.target.checked })
                  }
                />
                <span>Chặn Google index (noindex)</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Posts List View
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
            BLOG & SEO KIỂU WORDPRESS
          </span>
          <h1 className="mt-1 text-2xl font-semibold text-cream sm:text-3xl">
            Quản lý bài viết & Tối ưu Google SEO
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setPreviewMode(false);
            setError(null);
            setEditing(createEmptyPost());
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cream px-5 py-2.5 text-xs font-semibold text-obsidian transition hover:bg-chestnut"
        >
          <Plus className="h-4 w-4" />
          Viết bài mới
        </button>
      </div>

      <div className="glass-panel overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-black/30 font-mono text-[11px] uppercase tracking-wider text-cream-muted">
              <tr>
                <th className="px-4 py-3.5">Bài viết</th>
                <th className="px-4 py-3.5">Chuyên mục / Từ khóa</th>
                <th className="px-4 py-3.5">Điểm SEO</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {posts.map((post) => {
                const report = analyzePostSeo(post);
                return (
                  <tr key={post.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={post.cover_image}
                          alt={post.title}
                          className="h-12 w-16 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 max-w-md">
                          <strong className="line-clamp-1 text-sm text-cream">
                            {post.title}
                          </strong>
                          <span className="mt-0.5 block font-mono text-[11px] text-cream-muted">
                            /blog/{post.slug} ·{" "}
                            {formatVietnameseDate(post.published_at || post.updated_at)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="block text-cream">{post.category}</span>
                      <span className="font-mono text-[11px] text-chestnut">
                        {post.focus_keyword || "Chưa đặt từ khóa"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold ${
                          report.score >= 80
                            ? "bg-viewfinder/15 text-viewfinder"
                            : report.score >= 55
                              ? "bg-amber-400/15 text-amber-300"
                              : "bg-rose-500/15 text-rose-300"
                        }`}
                      >
                        {report.score}/100 · {report.grade}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 font-mono text-[10px] ${
                          post.status === "published"
                            ? "bg-viewfinder/15 text-viewfinder"
                            : "bg-white/10 text-cream-muted"
                        }`}
                      >
                        {post.status === "published" ? "Đã xuất bản" : "Bản nháp"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {post.status === "published" ? (
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            className="rounded-lg border border-white/12 p-1.5 text-cream-muted hover:text-chestnut"
                            title="Mở bài viết"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewMode(false);
                            setError(null);
                            setEditing(JSON.parse(JSON.stringify(post)));
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1 text-cream hover:border-chestnut"
                        >
                          <Pencil className="h-3 w-3" />
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(post.id, post.title)}
                          className="cursor-pointer rounded-lg border border-rose-500/20 p-1.5 text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
