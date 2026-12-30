import type { Booking, SiteSettings } from "@/types/database";

export async function notifyBookingWebhook(
  booking: Booking,
  settings: SiteSettings
): Promise<void> {
  const targetUrl =
    settings.cloudflare_webhook_url?.trim() ||
    process.env.CLOUDFLARE_WORKER_URL?.trim();

  if (!targetUrl || !settings.enable_booking_notifications) {
    return;
  }

  const endpoint = targetUrl.endsWith("/")
    ? `${targetUrl}webhook/booking`
    : `${targetUrl}/webhook/booking`;

  try {
    await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Secret": process.env.CLOUDFLARE_WEBHOOK_SECRET || "",
      },
      body: JSON.stringify({
        event: "booking.created",
        shop_name: settings.shop_name,
        booking,
      }),
      signal: AbortSignal.timeout(4500),
    });
  } catch (err) {
    console.warn("[Hạt Dẻ Camera] Booking webhook dispatch skipped/failed:", err);
  }
}
