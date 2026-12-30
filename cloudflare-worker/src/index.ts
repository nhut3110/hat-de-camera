export interface Env {
  SHOP_NAME: string;
  SITE_URL: string;
  WEBHOOK_SECRET?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  DISCORD_WEBHOOK_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  REVALIDATE_SECRET?: string;
}

interface BookingPayload {
  event: string;
  shop_name?: string;
  booking: {
    booking_code: string;
    camera_name: string;
    customer_name: string;
    customer_phone: string;
    start_date: string;
    end_date: string;
    pickup_time: string;
    return_time: string;
    rental_days: number;
    total_price: number;
    delivery_method: string;
    delivery_address?: string;
    customer_note?: string;
  };
}

function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + "đ";
}

async function sendNotification(env: Env, text: string): Promise<void> {
  const tasks: Promise<unknown>[] = [];

  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    tasks.push(
      fetch(
        `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: env.TELEGRAM_CHAT_ID,
            text,
            parse_mode: "HTML",
          }),
        }
      )
    );
  }

  if (env.DISCORD_WEBHOOK_URL) {
    tasks.push(
      fetch(env.DISCORD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: text.replace(/<[^>]+>/g, ""),
        }),
      })
    );
  }

  await Promise.allSettled(tasks);
}

function getTodayVietnamIso(): string {
  // UTC+7
  const vnNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return vnNow.toISOString().slice(0, 10);
}

async function runDailyScheduleDigest(env: Env): Promise<string> {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return "Skipped: SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not configured";
  }

  const today = getTodayVietnamIso();
  const url = `${env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/bookings?select=booking_code,camera_name,customer_name,customer_phone,start_date,end_date,pickup_time,return_time,status&status=in.(pending,confirmed,picked_up)&or=(start_date.eq.${today},end_date.eq.${today})`;

  const res = await fetch(url, {
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    },
  });

  if (!res.ok) {
    return `Supabase query failed: ${res.status}`;
  }

  const rows = (await res.json()) as Array<{
    booking_code: string;
    camera_name: string;
    customer_name: string;
    customer_phone: string;
    start_date: string;
    end_date: string;
    pickup_time: string;
    return_time: string;
    status: string;
  }>;

  if (rows.length === 0) {
    return `No pickups/returns for ${today}`;
  }

  const pickups = rows.filter((r) => r.start_date === today);
  const returns = rows.filter((r) => r.end_date === today);

  const lines: string[] = [
    `<b>📷 LỊCH ${env.SHOP_NAME.toUpperCase()} — ${today}</b>`,
    "",
  ];

  if (pickups.length > 0) {
    lines.push(`<b>▶ GIAO MÁY HÔM NAY (${pickups.length}):</b>`);
    for (const b of pickups) {
      lines.push(
        `• [${b.pickup_time}] <b>${b.camera_name}</b> — ${b.customer_name} (${b.customer_phone}) · ${b.booking_code}`
      );
    }
    lines.push("");
  }

  if (returns.length > 0) {
    lines.push(`<b>◀ NHẬN TRẢ MÁY HÔM NAY (${returns.length}):</b>`);
    for (const b of returns) {
      lines.push(
        `• [${b.return_time}] <b>${b.camera_name}</b> — ${b.customer_name} (${b.customer_phone}) · ${b.booking_code}`
      );
    }
  }

  await sendNotification(env, lines.join("\n"));
  return `Sent digest for ${today}: ${pickups.length} pickups, ${returns.length} returns`;
}

const worker: ExportedHandler<Env> = {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return Response.json({
        ok: true,
        service: "hat-de-camera-worker",
        date_vn: getTodayVietnamIso(),
      });
    }

    // 1. Webhook nhận thông báo đơn đặt máy mới từ Next.js API
    if (request.method === "POST" && url.pathname === "/webhook/booking") {
      const secret = request.headers.get("X-Webhook-Secret") || "";
      if (env.WEBHOOK_SECRET && secret !== env.WEBHOOK_SECRET) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }

      const payload = (await request.json()) as BookingPayload;
      const b = payload.booking;

      const msg = [
        `<b>📸 ĐƠN ĐẶT MÁY MỚI — ${payload.shop_name || env.SHOP_NAME}</b>`,
        `• Mã đơn: <code>${b.booking_code}</code>`,
        `• Thiết bị: <b>${b.camera_name}</b>`,
        `• Khách hàng: ${b.customer_name} — <b>${b.customer_phone}</b>`,
        `• Lịch thuê: ${b.start_date} (${b.pickup_time}) → ${b.end_date} (${b.return_time}) [${b.rental_days} ngày]`,
        `• Tạm tính: <b>${formatVND(b.total_price)}</b>`,
        `• Nhận máy: ${b.delivery_method === "delivery" ? `Giao tận nơi (${b.delivery_address || "Đà Nẵng"})` : "Nhận tại tiệm Phạm Văn Nghị"}`,
        b.customer_note ? `• Ghi chú: ${b.customer_note}` : "",
        "",
        `👉 Mở lịch Admin: ${env.SITE_URL}/admin/bookings`,
      ]
        .filter(Boolean)
        .join("\n");

      ctx.waitUntil(sendNotification(env, msg));
      return Response.json({ ok: true, queued: true });
    }

    // 2. Endpoint gọi tay để test nhắc lịch sáng
    if (request.method === "POST" && url.pathname === "/cron/daily-digest") {
      const secret = request.headers.get("X-Webhook-Secret") || "";
      if (env.WEBHOOK_SECRET && secret !== env.WEBHOOK_SECRET) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }
      const summary = await runDailyScheduleDigest(env);
      return Response.json({ ok: true, summary });
    }

    return Response.json({ error: "Not found" }, { status: 404 });
  },

  // 3. Cron Trigger chạy lúc 08:00 sáng giờ VN mỗi ngày (Cloudflare Free Tier)
  async scheduled(_controller, env, ctx): Promise<void> {
    ctx.waitUntil(runDailyScheduleDigest(env));
  },
};

export default worker;
