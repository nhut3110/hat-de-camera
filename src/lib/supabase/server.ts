import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient as createSupabaseJsClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export function isSupabaseConfiguredServer(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  if (url.includes("your-project-ref") || key.includes("your-supabase")) {
    return false;
  }
  return url.startsWith("http");
}

export async function createServerSupabaseClient() {
  if (!isSupabaseConfiguredServer()) return null;

  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options: CookieOptions;
          }[]
        ) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component — ignored safely
          }
        },
      },
    }
  );
}

export function createServiceRoleClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (
    !url ||
    !serviceKey ||
    url.includes("your-project-ref") ||
    serviceKey.includes("your-supabase")
  ) {
    return null;
  }
  return createSupabaseJsClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function requireAdminAuth(): Promise<{
  authorized: boolean;
  isDemoMode: boolean;
  userEmail?: string;
}> {
  if (!isSupabaseConfiguredServer()) {
    return {
      authorized: true,
      isDemoMode: true,
      userEmail: "demo@hatdecamera.vn",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { authorized: false, isDemoMode: false };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { authorized: false, isDemoMode: false };
  }

  const allowedRaw = (process.env.ADMIN_ALLOWED_EMAILS || "").trim();
  if (allowedRaw) {
    const allowed = allowedRaw
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (allowed.length > 0 && !allowed.includes((user.email || "").toLowerCase())) {
      return { authorized: false, isDemoMode: false };
    }
  } else {
    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (isAdmin === false) {
      return { authorized: false, isDemoMode: false };
    }
  }

  return {
    authorized: true,
    isDemoMode: false,
    userEmail: user.email || undefined,
  };
}
