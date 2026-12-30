import type { MetadataRoute } from "next";
import { getCameras, getPosts, getSiteSettings } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, cameras, posts] = await Promise.all([
    getSiteSettings(),
    getCameras({ includeHidden: false }),
    getPosts({ publishedOnly: true }),
  ]);

  const baseUrl = (settings.site_url || "https://hatdecamera.vn").replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(settings.updated_at || Date.now()),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/may-anh`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.85,
    },
  ];

  const cameraRoutes: MetadataRoute.Sitemap = cameras.map((cam) => ({
    url: `${baseUrl}/may-anh/${cam.slug}`,
    lastModified: new Date(cam.updated_at || Date.now()),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts
    .filter((p) => !p.noindex)
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updated_at || post.published_at || Date.now()),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  return [...staticRoutes, ...cameraRoutes, ...postRoutes];
}
