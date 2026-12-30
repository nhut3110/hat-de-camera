-- ============================================================================
-- HẠT DẺ CAMERA — SUPABASE POSTGRESQL SCHEMA + HARDENED RLS + STORAGE
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper: tự động cập nhật updated_at (cố định search_path theo chuẩn bảo mật)
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 0. ADMIN ALLOWLIST (Chống lạm dụng public signUp trên Supabase Auth)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ----------------------------------------------------------------------------
-- 1. SITE SETTINGS (Thông tin cửa hàng, SEO toàn trang, Social links JSONB)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id text primary key default 'default',
  shop_name text not null default 'Hạt Dẻ Camera',
  shop_tagline text not null default 'Cho thuê máy ảnh & thiết bị quay vlog tại Đà Nẵng',
  phone text not null default '+84911072291',
  phone_display text not null default '0911 072 291',
  email text not null default 'hello@hatdecamera.vn',
  address text not null default '3655+5HF, Đ. Phạm Văn Nghị, Thanh Khê, Đà Nẵng 550000, Việt Nam',
  district_city text not null default 'Thanh Khê, Đà Nẵng',
  opening_hours text not null default '06:00 – 22:30 (Thứ 2 – Chủ Nhật)',
  google_maps_url text not null default 'https://www.google.com/maps/place/Cho+thu%C3%AA+DJI+Pocket+4+%C4%90%C3%A0+N%E1%BA%B5ng/@16.057936,108.2089204,17z',
  google_maps_place_name text not null default 'Cho thuê DJI Pocket 4 Đà Nẵng',
  latitude double precision not null default 16.057936,
  longitude double precision not null default 108.2089204,
  google_rating numeric(2,1) not null default 5.0,
  google_review_count integer not null default 12,
  site_url text not null default 'https://hatdecamera.vn',
  default_seo_title text not null default 'Hạt Dẻ Camera — Cho Thuê Máy Ảnh Đà Nẵng | Fujifilm X-T3, Canon R50, DJI Pocket 4',
  default_seo_description text not null default 'Cho thuê máy ảnh Fujifilm X-T3, Canon EOS R50, DJI Osmo Pocket 4 tại Thanh Khê, Đà Nẵng. Giá hạt dẻ, thủ tục 5 phút, lịch trống minh bạch, mở cửa 06:00–22:30.',
  default_seo_keywords text[] not null default array['cho thuê máy ảnh đà nẵng', 'thuê dji pocket 4 đà nẵng', 'thuê fujifilm xt3 đà nẵng', 'thuê canon r50 đà nẵng', 'hạt dẻ camera'],
  default_og_image text not null default '/images/hero-showcase.jpg',
  ga4_measurement_id text not null default '',
  gsc_verification_code text not null default '',
  fb_pixel_id text not null default '',
  cloudflare_webhook_url text not null default '',
  enable_booking_notifications boolean not null default false,
  social_links jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 2. LANDING CONTENT (CMS chỉnh sửa nội dung Landing Page không cần code)
-- ----------------------------------------------------------------------------
create table if not exists public.landing_content (
  id text primary key default 'default',
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_landing_content_updated_at on public.landing_content;
create trigger trg_landing_content_updated_at
  before update on public.landing_content
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 3. CAMERAS (Kho máy ảnh & thiết bị — dễ dàng bổ sung máy mới trong tương lai)
-- ----------------------------------------------------------------------------
create table if not exists public.cameras (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  brand text not null,
  category text not null default 'mirrorless' check (category in ('mirrorless', 'vlog-gimbal', 'lens', 'accessory')),
  tagline text not null default '',
  short_description text not null default '',
  description text not null default '',
  cover_image text not null default '/images/hero-showcase.jpg',
  gallery text[] not null default array[]::text[],
  pricing jsonb not null default '{"half_day": 180000, "daily": 280000, "two_days": 250000, "weekly": 1500000}'::jsonb,
  deposit_info text not null default 'CCCD gắn chip + Cọc nhẹ hoặc giữ giấy tờ',
  deposit_amount integer not null default 500000,
  quantity integer not null default 1 check (quantity >= 1),
  status text not null default 'available' check (status in ('available', 'maintenance', 'hidden')),
  is_featured boolean not null default true,
  sort_order integer not null default 0,
  best_for text[] not null default array[]::text[],
  specs jsonb not null default '[]'::jsonb,
  included_accessories text[] not null default array[]::text[],
  highlight_exif text not null default '',
  accent_color text not null default '#E89B4F',
  seo_title text not null default '',
  seo_description text not null default '',
  seo_keywords text[] not null default array[]::text[],
  og_image text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_cameras_slug on public.cameras (slug);
create index if not exists idx_cameras_status_order on public.cameras (status, sort_order);

drop trigger if exists trg_cameras_updated_at on public.cameras;
create trigger trg_cameras_updated_at
  before update on public.cameras
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 4. BOOKINGS (Lịch cho thuê máy & Đơn đặt trước từ khách / Admin)
-- ----------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  camera_id uuid not null references public.cameras(id) on delete cascade,
  camera_name text not null,
  customer_name text not null,
  customer_phone text not null,
  customer_zalo text default '',
  customer_id_note text default '',
  start_date date not null,
  end_date date not null,
  pickup_time text not null default '08:00',
  return_time text not null default '20:00',
  rental_days integer not null default 1 check (rental_days >= 1),
  addons text[] not null default array[]::text[],
  total_price integer not null default 0,
  deposit_amount integer not null default 0,
  deposit_paid boolean not null default false,
  delivery_method text not null default 'pickup' check (delivery_method in ('pickup', 'delivery')),
  delivery_address text default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'picked_up', 'returned', 'cancelled')),
  customer_note text default '',
  admin_note text default '',
  source text not null default 'website' check (source in ('website', 'zalo', 'phone', 'walk_in')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint bookings_valid_date_range check (end_date >= start_date)
);

create index if not exists idx_bookings_camera_dates on public.bookings (camera_id, start_date, end_date);
create index if not exists idx_bookings_status on public.bookings (status);
create index if not exists idx_bookings_dates on public.bookings (start_date, end_date);

drop trigger if exists trg_bookings_updated_at on public.bookings;
create trigger trg_bookings_updated_at
  before update on public.bookings
  for each row execute function public.handle_updated_at();

-- RPC công khai chỉ trả về khoảng ngày bận (ẩn hoàn toàn SĐT & tên khách)
create or replace function public.get_camera_busy_dates()
returns table (
  camera_id uuid,
  start_date date,
  end_date date,
  status text
)
language sql
stable
security definer
set search_path = ''
as $$
  select b.camera_id, b.start_date, b.end_date, b.status
  from public.bookings b
  where b.status in ('pending', 'confirmed', 'picked_up');
$$;

revoke all on function public.get_camera_busy_dates() from public;
grant execute on function public.get_camera_busy_dates() to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. POSTS (Blog & SEO kiểu WordPress)
-- ----------------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null default '',
  cover_image text not null default '/images/hero-showcase.jpg',
  cover_alt text not null default '',
  category text not null default 'Kinh nghiệm thuê máy',
  tags text[] not null default array[]::text[],
  author_name text not null default 'Hạt Dẻ Camera',
  status text not null default 'draft' check (status in ('draft', 'published')),
  is_featured boolean not null default false,
  reading_time_minutes integer not null default 4,
  related_camera_ids text[] not null default array[]::text[],
  focus_keyword text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  canonical_url text not null default '',
  og_image text not null default '',
  noindex boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_posts_slug on public.posts (slug);
create index if not exists idx_posts_status_published on public.posts (status, published_at desc);

drop trigger if exists trg_posts_updated_at on public.posts;
create trigger trg_posts_updated_at
  before update on public.posts
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS) + DATA API GRANTS
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.site_settings, public.landing_content, public.cameras, public.posts to anon, authenticated;
grant insert on public.bookings to anon, authenticated;
grant select, insert, update, delete on public.site_settings, public.landing_content, public.cameras, public.bookings, public.posts to authenticated;

alter table public.site_settings enable row level security;
alter table public.landing_content enable row level security;
alter table public.cameras enable row level security;
alter table public.bookings enable row level security;
alter table public.posts enable row level security;

-- Site Settings
drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin write site settings" on public.site_settings;
create policy "Admin write site settings"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Landing Content
drop policy if exists "Public can read landing content" on public.landing_content;
create policy "Public can read landing content"
  on public.landing_content for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin write landing content" on public.landing_content;
create policy "Admin write landing content"
  on public.landing_content for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Cameras
drop policy if exists "Public can read non-hidden cameras" on public.cameras;
create policy "Public can read non-hidden cameras"
  on public.cameras for select
  to anon
  using (status <> 'hidden');

drop policy if exists "Authenticated non-admin read non-hidden cameras" on public.cameras;
create policy "Authenticated non-admin read non-hidden cameras"
  on public.cameras for select
  to authenticated
  using (status <> 'hidden' or public.is_admin());

drop policy if exists "Admin write cameras" on public.cameras;
create policy "Admin write cameras"
  on public.cameras for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Posts
drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts"
  on public.posts for select
  to anon
  using (status = 'published');

drop policy if exists "Authenticated read posts" on public.posts;
create policy "Authenticated read posts"
  on public.posts for select
  to authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "Admin write posts" on public.posts;
create policy "Admin write posts"
  on public.posts for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Bookings
drop policy if exists "Public can create booking requests" on public.bookings;
create policy "Public can create booking requests"
  on public.bookings for insert
  to anon, authenticated
  with check (status = 'pending' and source = 'website');

drop policy if exists "Admin full access bookings" on public.bookings;
create policy "Admin full access bookings"
  on public.bookings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. SUPABASE STORAGE BUCKET (Lưu ảnh máy ảnh, ảnh blog, ảnh OG SEO)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "Public read media bucket" on storage.objects;
create policy "Public read media bucket"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "Admin upload media" on storage.objects;
create policy "Admin upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admin update media" on storage.objects;
create policy "Admin update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admin delete media" on storage.objects;
create policy "Admin delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and public.is_admin());
