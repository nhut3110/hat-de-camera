import type { SocialPlatform } from "@/types/database";
import { Globe, MapPin, MessageCircle } from "lucide-react";

export function SocialIcon({
  platform,
  className = "h-4 w-4",
}: {
  platform: SocialPlatform;
  className?: string;
}) {
  switch (platform) {
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14c-.29-.04-1.3-.14-2.48-.14-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V21h3.32z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52V6.8a4.84 4.84 0 0 1-1-.11z" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.57A3.01 3.01 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13c1.88.57 9.38.57 9.38.57s7.5 0 9.38-.57a3.01 3.01 0 0 0 2.12-2.13A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8zM9.6 15.5V8.5l6.2 3.5-6.2 3.5z" />
        </svg>
      );
    case "threads":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
          <path d="M16.5 11.4c-.3-2.6-1.9-4.1-4.3-4.1-2.5 0-4.2 1.6-4.2 4.4 0 2.7 1.6 4.4 4.1 4.4 1.6 0 2.9-.7 3.7-1.9" />
          <path d="M12.2 13.7c1.6 0 2.9-.9 3.1-2.3.1-1.3-.8-2.2-2.3-2.2-1.4 0-2.4.9-2.4 2.2 0 1.3.7 2.3 1.6 2.3z" />
          <circle cx="12" cy="12" r="9.5" />
        </svg>
      );
    case "zalo":
      return <MessageCircle className={className} aria-hidden="true" />;
    case "google_maps":
      return <MapPin className={className} aria-hidden="true" />;
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}

export function getSocialPlatformMeta(platform: SocialPlatform): {
  name: string;
  badgeColor: string;
} {
  switch (platform) {
    case "facebook":
      return { name: "Facebook", badgeColor: "text-sky-400 bg-sky-500/10 border-sky-500/20" };
    case "instagram":
      return { name: "Instagram", badgeColor: "text-pink-400 bg-pink-500/10 border-pink-500/20" };
    case "tiktok":
      return { name: "TikTok", badgeColor: "text-teal-300 bg-teal-500/10 border-teal-500/20" };
    case "zalo":
      return { name: "Zalo", badgeColor: "text-blue-400 bg-blue-500/10 border-blue-500/20" };
    case "youtube":
      return { name: "YouTube", badgeColor: "text-red-400 bg-red-500/10 border-red-500/20" };
    case "threads":
      return { name: "Threads", badgeColor: "text-zinc-200 bg-zinc-500/15 border-zinc-500/25" };
    case "google_maps":
      return { name: "Google Maps", badgeColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
    default:
      return { name: "Liên kết", badgeColor: "text-chestnut bg-chestnut/10 border-chestnut/20" };
  }
}
