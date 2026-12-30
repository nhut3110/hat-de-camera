# Hạt Dẻ Camera — Cho Thuê Máy Ảnh Đà Nẵng

Website Landing Page chuẩn SEO + Hệ thống quản trị CMS kiểu WordPress + Quản lý lịch cho thuê máy cho **Hạt Dẻ Camera** (Thanh Khê, Đà Nẵng).

- **Thiết bị ban đầu:** Fujifilm X-T3, Canon EOS R50, DJI Osmo Pocket 4 *(dễ dàng thêm máy ảnh, ống kính, phụ kiện mới ngay từ Admin)*.
- **Địa chỉ tiệm:** 3655+5HF, Đ. Phạm Văn Nghị, Thanh Khê, Đà Nẵng 550000 (`06:00 – 22:30`, Hotline `0911 072 291`).
- **Kiến trúc triển khai:** Next.js App Router (Vercel) + Supabase (PostgreSQL, Auth, Storage, RLS) + Cloudflare Worker Free Tier (Thông báo đơn mới qua Telegram/Discord & Cron nhắc lịch giao/trả mỗi sáng).

---

## Tính năng chính

### 1. Landing Page & SEO Công khai
- **Giao diện Darkroom Editorial ("Hook mắt"):** Lấy cảm hứng từ bố cục tinh gọn của *Dockring* kết hợp chi tiết micro-craft của *Fragma UI* (Viewfinder tương tác chuyển cảnh 3 dòng máy, bộ đếm ngày thuê kèm đồng hồ bán nguyệt tính giá & kiểm tra trùng lịch trực tiếp, thẻ Bưu thiếp Đà Nẵng, bản đồ Google Maps tương tác và Footer chữ lớn).
- **Tối ưu SEO kỹ thuật:**
  - SSR / Dynamic Metadata cho từng trang (`/`, `/may-anh`, `/may-anh/[slug]`, `/blog`, `/blog/[slug]`).
  - Schema JSON-LD tự động: `LocalBusiness`, `Product` / `Offer`, `BlogPosting`, `FAQPage`.
  - Tự động sinh `/sitemap.xml` và `/robots.txt`.
  - Hỗ trợ gắn **Google Analytics (GA4)** và **Google Search Console** trực tiếp từ Admin.
- **Liên kết mạng xã hội động:** Thêm/bật/tắt Facebook, Instagram, TikTok, Zalo, Threads, YouTube từ Admin và hiển thị tự động trên Landing Page & Footer.

### 2. Admin CMS kiểu WordPress (`/admin`)
- **Tổng quan (`/admin`):** Thống kê đơn chờ xác nhận, máy đang cho thuê, doanh thu, lịch giao/nhận sắp tới.
- **Lịch cho thuê máy (`/admin/bookings`):** Lịch tháng trực quan + Danh sách đơn, cảnh báo trùng lịch theo số lượng máy thực có, tạo lịch thủ công cho khách đặt qua Zalo/gọi điện, theo dõi tiền cọc và đổi trạng thái 1 chạm.
- **Kho máy ảnh (`/admin/cameras`):** Thêm/sửa/ẩn thiết bị không giới hạn (giá theo buổi / ngày / 2+ ngày / tuần, thông số kỹ thuật, combo phụ kiện tặng kèm, tải ảnh lên Supabase Storage, SEO riêng từng máy).
- **Bài viết & SEO (`/admin/posts`):** Trình soạn thảo kiểu WordPress có thanh công cụ định dạng, chèn ảnh, xem trước trực tiếp, **chấm điểm SEO kiểu Yoast (0–100)** và **xem trước kết quả tìm kiếm Google SERP**.
- **Chỉnh sửa nội dung Landing Page (`/admin/content`):** Sửa trực tiếp Hero, Điểm mạnh, Bưu thiếp Đà Nẵng, Danh mục phụ kiện thuê thêm, Đánh giá khách hàng, Câu hỏi FAQ và CTA cuối trang mà không cần đụng code.
- **Cài đặt, SEO & MXH (`/admin/settings`):** Cập nhật thông tin tiệm, tọa độ bản đồ, quản lý link MXH động, GA4/GSC, nút làm mới cache SEO và kết nối Cloudflare Worker.

---

## Chạy thử cục bộ (Chế độ Demo ngay lập tức)

```bash
npm install
npm run dev
```

Mở `http://localhost:3000` (Landing Page) và `http://localhost:3000/admin` (Admin CMS).
Khi chưa khai báo Supabase keys trong `.env.local`, hệ thống tự động chạy ở **Chế độ Demo cục bộ** (lưu dữ liệu vào `data/demo-store.json`) để bạn và khách xem trước, sửa nội dung, thêm máy và test lịch ngay!

---

## Hướng dẫn triển khai Production (GitHub + Supabase + Vercel + Cloudflare Free)

### Bước 1: Đẩy source lên GitHub
```bash
git init
git add .
git commit -m "feat: initial Hạt Dẻ Camera landing page, SEO blog and rental admin CMS"
git branch -M main
git remote add origin https://github.com/nhut3110/hat-de-camera.git
git push -u origin main
```

### Bước 2: Thiết lập Supabase (Database + Auth + Storage)
1. Tạo project mới trên [Supabase](https://supabase.com/).
2. Vào **SQL Editor → New Query**, dán và chạy toàn bộ file [`supabase/schema.sql`](./supabase/schema.sql).
3. Chạy tiếp file [`supabase/seed.sql`](./supabase/seed.sql) để nạp dữ liệu khởi tạo (Fujifilm X-T3, Canon EOS R50, DJI Pocket 4, bài viết SEO mẫu và thông tin cửa hàng Đà Nẵng).
4. Vào **Authentication → Users → Add user** để tạo tài khoản email/mật khẩu đăng nhập `/admin/login`.
5. Vào **Project Settings → API** lấy `Project URL`, `anon public key` và `service_role key`.

### Bước 3: Deploy Frontend lên Vercel
1. Vào [Vercel](https://vercel.com/) → **Add New Project** → Import repo `nhut3110/hat-de-camera`.
2. Thêm các Environment Variables (xem mẫu trong `.env.example`):
   - `NEXT_PUBLIC_SITE_URL` (VD: `https://hatdecamera.vn` hoặc domain `.vercel.app`)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_ALLOWED_EMAILS` (email admin vừa tạo trên Supabase Auth)
   - `REVALIDATE_SECRET` (chuỗi bí mật bất kỳ)
   - `CLOUDFLARE_WORKER_URL` & `CLOUDFLARE_WEBHOOK_SECRET` (sau khi hoàn thành Bước 4)
3. Bấm **Deploy**.

### Bước 4: Deploy Cloudflare Worker (Gói Miễn Phí)
```bash
cd cloudflare-worker
npm install
npx wrangler login

# Đặt các biến bí mật cho thông báo Telegram/Discord & nhắc lịch sáng 08:00
npx wrangler secret put WEBHOOK_SECRET
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY

# Deploy lên Cloudflare Workers Free
npm run deploy
```
Sau khi deploy xong, copy URL worker (`https://hat-de-camera-worker.<subdomain>.workers.dev`) dán vào **Admin → Cài đặt → Cloudflare Worker** (hoặc biến `CLOUDFLARE_WORKER_URL` trên Vercel).
