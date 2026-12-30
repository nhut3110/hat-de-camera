import {
  getBookings,
  getCameras,
  getLandingContent,
  getPosts,
  getSiteSettings,
} from "@/lib/data-service";
import { buildFaqJsonLd, buildLocalBusinessJsonLd } from "@/lib/seo";
import { LandingClient } from "@/components/landing/LandingClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, content, cameras, bookings, posts] = await Promise.all([
    getSiteSettings(),
    getLandingContent(),
    getCameras({ includeHidden: false }),
    getBookings({ publicBusyOnly: true }),
    getPosts({ publishedOnly: true }),
  ]);

  const businessJsonLd = buildLocalBusinessJsonLd(settings, cameras);
  const faqJsonLd = buildFaqJsonLd(content.faqs);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <LandingClient
        settings={settings}
        content={content}
        cameras={cameras}
        bookings={bookings}
        posts={posts}
      />
    </>
  );
}
