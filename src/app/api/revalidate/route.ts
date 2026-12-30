import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminAuth } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const secret = request.headers.get("x-revalidate-secret");
  const expectedSecret = process.env.REVALIDATE_SECRET;

  const isSecretValid = Boolean(expectedSecret && secret === expectedSecret);
  if (!isSecretValid) {
    const auth = await requireAdminAuth();
    if (!auth.authorized) {
      return NextResponse.json({ error: "Không có quyền làm mới cache." }, { status: 401 });
    }
  }

  let paths = ["/", "/may-anh", "/blog", "/sitemap.xml"];
  try {
    const body = (await request.json()) as { paths?: string[] };
    if (Array.isArray(body.paths) && body.paths.length > 0) {
      paths = body.paths;
    }
  } catch {
    // Use default paths
  }

  for (const p of paths) {
    revalidatePath(p);
  }

  return NextResponse.json({
    revalidated: true,
    paths,
    timestamp: new Date().toISOString(),
  });
}
