import type { Camera, FaqItem, Post, SiteSettings } from "@/types/database";
import { slugifyVietnamese } from "./utils";

export interface SeoCheckItem {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

export interface SeoAnalysisResult {
  score: number;
  grade: "Tốt" | "Khá" | "Cần tối ưu";
  checks: SeoCheckItem[];
}

export function analyzePostSeo(post: {
  title: string;
  slug: string;
  content: string;
  focus_keyword: string;
  seo_title: string;
  seo_description: string;
  cover_image: string;
  cover_alt: string;
}): SeoAnalysisResult {
  const checks: SeoCheckItem[] = [];
  const titleToUse = (post.seo_title || post.title || "").trim();
  const desc = (post.seo_description || "").trim();
  const kw = (post.focus_keyword || "").trim().toLowerCase();
  const kwSlug = slugifyVietnamese(kw);
  const plainContent = post.content.replace(/[#*_`>\-\[\]()!]/g, " ").trim();
  const wordCount = plainContent.split(/\s+/).filter(Boolean).length;

  // 1. SEO Title length (45-65 chars ideal)
  if (titleToUse.length >= 40 && titleToUse.length <= 65) {
    checks.push({
      id: "title-len",
      label: "Độ dài SEO Title tối ưu",
      status: "pass",
      detail: `${titleToUse.length}/65 ký tự — hiển thị gọn đẹp trên Google SERP.`,
    });
  } else if (titleToUse.length > 0) {
    checks.push({
      id: "title-len",
      label: "Độ dài SEO Title chưa tối ưu",
      status: "warn",
      detail: `Hiện ${titleToUse.length} ký tự (nên từ 40–65 ký tự).`,
    });
  } else {
    checks.push({
      id: "title-len",
      label: "Thiếu SEO Title",
      status: "fail",
      detail: "Hãy nhập tiêu đề bài viết hoặc SEO Title.",
    });
  }

  // 2. Meta Description length (120-160 chars ideal)
  if (desc.length >= 120 && desc.length <= 165) {
    checks.push({
      id: "desc-len",
      label: "Meta Description chuẩn SEO",
      status: "pass",
      detail: `${desc.length}/160 ký tự — đủ ý thu hút click.`,
    });
  } else if (desc.length >= 60) {
    checks.push({
      id: "desc-len",
      label: "Meta Description cần tinh chỉnh",
      status: "warn",
      detail: `Hiện ${desc.length} ký tự (nên từ 120–160 ký tự).`,
    });
  } else {
    checks.push({
      id: "desc-len",
      label: "Meta Description quá ngắn hoặc trống",
      status: "fail",
      detail: "Viết mô tả hấp dẫn 120–160 ký tự có chứa từ khóa chính.",
    });
  }

  // 3. Focus keyword checks
  if (!kw) {
    checks.push({
      id: "kw-set",
      label: "Chưa đặt từ khóa trọng tâm (Focus Keyword)",
      status: "fail",
      detail: "Ví dụ: thuê dji pocket 4 đà nẵng, thuê máy ảnh fujifilm đà nẵng.",
    });
  } else {
    const inTitle = titleToUse.toLowerCase().includes(kw);
    checks.push({
      id: "kw-title",
      label: "Từ khóa chính trong tiêu đề",
      status: inTitle ? "pass" : "warn",
      detail: inTitle
        ? `Đã có "${post.focus_keyword}" trong SEO Title.`
        : `Nên thêm "${post.focus_keyword}" vào tiêu đề.`,
    });

    const inSlug = post.slug.toLowerCase().includes(kwSlug);
    checks.push({
      id: "kw-slug",
      label: "Từ khóa chính trong URL slug",
      status: inSlug ? "pass" : "warn",
      detail: inSlug
        ? `Slug /blog/${post.slug} đã chứa từ khóa.`
        : `Nên chứa "${kwSlug}" trong URL slug.`,
    });

    const inDesc = desc.toLowerCase().includes(kw);
    checks.push({
      id: "kw-desc",
      label: "Từ khóa chính trong Meta Description",
      status: inDesc ? "pass" : "warn",
      detail: inDesc
        ? "Meta description đã nhắc đến từ khóa chính."
        : "Thêm từ khóa chính vào mô tả để Google in đậm trên kết quả tìm kiếm.",
    });

    const firstParagraph = plainContent.slice(0, 350).toLowerCase();
    const inIntro = firstParagraph.includes(kw);
    checks.push({
      id: "kw-intro",
      label: "Từ khóa xuất hiện ở đoạn mở đầu",
      status: inIntro ? "pass" : "warn",
      detail: inIntro
        ? "Đoạn mở bài có chứa từ khóa chính."
        : "Nên nhắc đến từ khóa chính ngay trong 100 chữ đầu tiên.",
    });
  }

  // 4. Content length & Headings
  if (wordCount >= 350) {
    checks.push({
      id: "word-count",
      label: "Độ dài nội dung đạt chuẩn bài SEO",
      status: "pass",
      detail: `${wordCount} từ — đủ chiều sâu để xếp hạng.`,
    });
  } else if (wordCount >= 150) {
    checks.push({
      id: "word-count",
      label: "Nội dung hơi ngắn",
      status: "warn",
      detail: `Hiện ${wordCount} từ (bài SEO nên từ 350+ từ).`,
    });
  } else {
    checks.push({
      id: "word-count",
      label: "Nội dung quá ngắn",
      status: "fail",
      detail: `Hiện chỉ ${wordCount} từ.`,
    });
  }

  const hasSubheadings = /^##\s+/m.test(post.content);
  checks.push({
    id: "headings",
    label: "Cấu trúc tiêu đề phụ (H2/H3)",
    status: hasSubheadings ? "pass" : "warn",
    detail: hasSubheadings
      ? "Bài viết đã phân tách các mục H2 rõ ràng."
      : "Dùng ## để tạo tiêu đề mục giúp Google & người đọc dễ quét nội dung.",
  });

  // 5. Featured Image + Alt Text
  if (post.cover_image && post.cover_alt.trim().length >= 5) {
    checks.push({
      id: "image-alt",
      label: "Ảnh đại diện & thẻ Alt SEO",
      status: "pass",
      detail: "Đã có ảnh bìa và mô tả Alt đầy đủ.",
    });
  } else if (post.cover_image) {
    checks.push({
      id: "image-alt",
      label: "Thiếu thẻ Alt cho ảnh đại diện",
      status: "warn",
      detail: "Thêm mô tả Alt chứa ngữ cảnh ảnh để tăng SEO hình ảnh.",
    });
  } else {
    checks.push({
      id: "image-alt",
      label: "Chưa có ảnh đại diện",
      status: "fail",
      detail: "Thêm ảnh bìa để hiển thị đẹp khi share Facebook / Google Discover.",
    });
  }

  const maxPoints = checks.length * 10;
  const points = checks.reduce((sum, c) => {
    if (c.status === "pass") return sum + 10;
    if (c.status === "warn") return sum + 5;
    return sum;
  }, 0);

  const score = maxPoints > 0 ? Math.round((points / maxPoints) * 100) : 0;
  const grade = score >= 80 ? "Tốt" : score >= 55 ? "Khá" : "Cần tối ưu";

  return { score, grade, checks };
}

export function buildLocalBusinessJsonLd(settings: SiteSettings, cameras: Camera[]) {
  const sameAs = settings.social_links
    .filter((s) => s.is_active && s.url && s.url.startsWith("http"))
    .map((s) => s.url);

  const prices = cameras
    .filter((c) => c.status !== "hidden")
    .map((c) => c.pricing.daily);
  const minPrice = prices.length ? Math.min(...prices) : 150000;
  const maxPrice = prices.length ? Math.max(...prices) : 500000;

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${settings.site_url}/#business`,
    name: settings.shop_name,
    alternateName: settings.google_maps_place_name,
    description: settings.default_seo_description,
    url: settings.site_url,
    telephone: settings.phone,
    email: settings.email,
    image: `${settings.site_url}${settings.default_og_image.startsWith("/") ? settings.default_og_image : "/" + settings.default_og_image}`,
    priceRange: `${minPrice.toLocaleString("vi-VN")}đ - ${maxPrice.toLocaleString("vi-VN")}đ`,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: "Thanh Khê",
      addressRegion: "Đà Nẵng",
      postalCode: "550000",
      addressCountry: "VN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: settings.latitude,
      longitude: settings.longitude,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "06:00",
        closes: "22:30",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: settings.google_rating,
      reviewCount: settings.google_review_count,
      bestRating: 5,
    },
    sameAs,
  };
}

export function buildCameraProductJsonLd(camera: Camera, settings: SiteSettings) {
  const imageUrl = camera.cover_image.startsWith("http")
    ? camera.cover_image
    : `${settings.site_url}${camera.cover_image}`;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `Cho thuê ${camera.name} tại Đà Nẵng — ${settings.shop_name}`,
    description: camera.seo_description || camera.short_description,
    image: imageUrl,
    brand: {
      "@type": "Brand",
      name: camera.brand,
    },
    sku: camera.slug,
    offers: {
      "@type": "Offer",
      url: `${settings.site_url}/may-anh/${camera.slug}`,
      priceCurrency: "VND",
      price: camera.pricing.daily,
      availability:
        camera.status === "available"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "LocalBusiness",
        name: settings.shop_name,
      },
    },
  };
}

export function buildBlogPostingJsonLd(post: Post, settings: SiteSettings) {
  const imageUrl = post.cover_image.startsWith("http")
    ? post.cover_image
    : `${settings.site_url}${post.cover_image}`;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    image: imageUrl,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at,
    author: {
      "@type": "Person",
      name: post.author_name || settings.shop_name,
    },
    publisher: {
      "@type": "Organization",
      name: settings.shop_name,
      url: settings.site_url,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${settings.site_url}/blog/${post.slug}`,
    },
  };
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
