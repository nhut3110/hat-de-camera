import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getBookings,
  getCameraBySlug,
  getCameras,
  getLandingContent,
  getSiteSettings,
} from "@/lib/data-service";
import { buildCameraProductJsonLd } from "@/lib/seo";
import { CameraDetailClient } from "@/components/landing/CameraDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [camera, settings] = await Promise.all([
    getCameraBySlug(slug),
    getSiteSettings(),
  ]);

  if (!camera || camera.status === "hidden") {
    return { title: "Không tìm thấy thiết bị" };
  }

  const title = camera.seo_title || `Cho thuê ${camera.name} Đà Nẵng`;
  const description = camera.seo_description || camera.short_description;
  const ogImage = camera.og_image || camera.cover_image;
  const hasBrandSuffix = title
    .toLowerCase()
    .includes(settings.shop_name.toLowerCase());

  return {
    title: hasBrandSuffix ? { absolute: title } : title,
    description,
    keywords: camera.seo_keywords,
    alternates: { canonical: `/may-anh/${camera.slug}` },
    openGraph: {
      title,
      description,
      url: `${settings.site_url}/may-anh/${camera.slug}`,
      images: [{ url: ogImage, alt: camera.name }],
    },
  };
}

export default async function CameraDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [camera, allCameras, bookings, content, settings] = await Promise.all([
    getCameraBySlug(slug),
    getCameras({ includeHidden: false }),
    getBookings({ publicBusyOnly: true }),
    getLandingContent(),
    getSiteSettings(),
  ]);

  if (!camera || camera.status === "hidden") {
    notFound();
  }

  const productJsonLd = buildCameraProductJsonLd(camera, settings);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <CameraDetailClient
        camera={camera}
        allCameras={allCameras}
        bookings={bookings}
        addons={content.addons_catalog}
        settings={settings}
      />
    </>
  );
}
