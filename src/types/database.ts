export type CameraStatus = "available" | "maintenance" | "hidden";

export type CameraCategory = "mirrorless" | "vlog-gimbal" | "lens" | "accessory";

export interface CameraSpec {
  label: string;
  value: string;
}

export interface CameraPricing {
  half_day: number; // Thuê theo buổi (4-6 tiếng)
  daily: number; // Giá 1 ngày
  two_days: number; // Giá / ngày khi thuê 2-3 ngày
  weekly: number; // Giá / tuần (7 ngày)
}

export interface Camera {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: CameraCategory;
  tagline: string;
  short_description: string;
  description: string;
  cover_image: string;
  gallery: string[];
  pricing: CameraPricing;
  deposit_info: string;
  deposit_amount: number;
  quantity: number;
  status: CameraStatus;
  is_featured: boolean;
  sort_order: number;
  best_for: string[];
  specs: CameraSpec[];
  included_accessories: string[];
  highlight_exif: string; // e.g. "26.1MP · X-TRANS IV · 4K60"
  accent_color: string; // hex accent in viewfinder UI
  // Per-camera SEO
  seo_title: string;
  seo_description: string;
  seo_keywords: string[];
  og_image: string;
  created_at: string;
  updated_at: string;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "picked_up"
  | "returned"
  | "cancelled";

export interface BookingAddon {
  id: string;
  name: string;
  price_per_day: number;
  flat_fee?: boolean;
}

export interface Booking {
  id: string;
  booking_code: string;
  camera_id: string;
  camera_name: string;
  customer_name: string;
  customer_phone: string;
  customer_zalo?: string;
  customer_id_note?: string;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  pickup_time: string; // e.g. "08:00"
  return_time: string; // e.g. "20:00"
  rental_days: number;
  addons: string[];
  total_price: number;
  deposit_amount: number;
  deposit_paid: boolean;
  delivery_method: "pickup" | "delivery";
  delivery_address?: string;
  status: BookingStatus;
  customer_note?: string;
  admin_note?: string;
  source: "website" | "zalo" | "phone" | "walk_in";
  created_at: string;
  updated_at: string;
}

export type PostStatus = "draft" | "published";

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  cover_alt: string;
  category: string;
  tags: string[];
  author_name: string;
  status: PostStatus;
  is_featured: boolean;
  reading_time_minutes: number;
  related_camera_ids: string[];
  // WordPress/Yoast-style SEO fields
  focus_keyword: string;
  seo_title: string;
  seo_description: string;
  canonical_url: string;
  og_image: string;
  noindex: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type SocialPlatform =
  | "facebook"
  | "instagram"
  | "tiktok"
  | "zalo"
  | "threads"
  | "youtube"
  | "google_maps"
  | "website";

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  handle: string;
  url: string;
  is_active: boolean;
  sort_order: number;
}

export interface SiteSettings {
  id: string;
  shop_name: string;
  shop_tagline: string;
  phone: string;
  phone_display: string;
  email: string;
  address: string;
  district_city: string;
  opening_hours: string;
  google_maps_url: string;
  google_maps_place_name: string;
  latitude: number;
  longitude: number;
  google_rating: number;
  google_review_count: number;
  // Global SEO
  site_url: string;
  default_seo_title: string;
  default_seo_description: string;
  default_seo_keywords: string[];
  default_og_image: string;
  ga4_measurement_id: string;
  gsc_verification_code: string;
  fb_pixel_id: string;
  // Integrations
  cloudflare_webhook_url: string;
  enable_booking_notifications: boolean;
  social_links: SocialLink[];
  updated_at: string;
}

export interface HeroContent {
  announcement_badge: string;
  announcement_link_text: string;
  headline_prefix: string;
  headline_italic: string;
  subtitle: string;
  primary_cta_label: string;
  secondary_cta_label: string;
  trust_stats: { label: string; value: string }[];
}

export interface WhyUsItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  metric: string;
}

export interface ProcessStep {
  step_number: string;
  title: string;
  description: string;
  highlight: string;
}

export interface Testimonial {
  id: string;
  customer_name: string;
  role: string;
  camera_used: string;
  rating: number;
  quote: string;
  date_label: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FinalCtaContent {
  eyebrow: string;
  headline_prefix: string;
  headline_italic: string;
  subtitle: string;
  primary_button: string;
  secondary_button: string;
}

export interface LandingContent {
  hero: HeroContent;
  spotlight_eyebrow: string;
  spotlight_heading_prefix: string;
  spotlight_heading_italic: string;
  spotlight_subtitle: string;
  why_us: WhyUsItem[];
  postcard_eyebrow: string;
  postcard_title: string;
  postcard_note: string;
  process_steps: ProcessStep[];
  deposit_policy_summary: string;
  addons_catalog: BookingAddon[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  final_cta: FinalCtaContent;
  updated_at: string;
}

export interface DemoStore {
  settings: SiteSettings;
  content: LandingContent;
  cameras: Camera[];
  bookings: Booking[];
  posts: Post[];
}
