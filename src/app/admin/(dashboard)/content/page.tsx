import { getLandingContent } from "@/lib/data-service";
import { ContentManager } from "@/components/admin/ContentManager";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const content = await getLandingContent();
  return <ContentManager initialContent={content} />;
}
