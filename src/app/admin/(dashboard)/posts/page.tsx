import { getCameras, getPosts, getSiteSettings } from "@/lib/data-service";
import { PostsManager } from "@/components/admin/PostsManager";

export const dynamic = "force-dynamic";

export default async function AdminPostsPage() {
  const [posts, cameras, settings] = await Promise.all([
    getPosts({ publishedOnly: false }),
    getCameras({ includeHidden: true }),
    getSiteSettings(),
  ]);

  return (
    <PostsManager
      initialPosts={posts}
      cameras={cameras}
      siteUrl={settings.site_url}
    />
  );
}
