import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  Booking,
  Camera,
  DemoStore,
  LandingContent,
  Post,
  SiteSettings,
} from "@/types/database";
import { createInitialSeedStore } from "./seed-data";
import {
  createServerSupabaseClient,
  createServiceRoleClient,
  isSupabaseConfiguredServer,
} from "./supabase/server";

const DEMO_STORE_PATH = path.join(process.cwd(), "data", "demo-store.json");

// In-memory cache fallback for read-only serverless environments (e.g. Vercel without Supabase)
let memoryStore: DemoStore | null = null;

function readDemoStore(): DemoStore {
  if (memoryStore) {
    try {
      if (fs.existsSync(DEMO_STORE_PATH)) {
        const raw = fs.readFileSync(DEMO_STORE_PATH, "utf-8");
        memoryStore = JSON.parse(raw) as DemoStore;
      }
    } catch {
      // Keep memoryStore
    }
    return memoryStore;
  }

  try {
    if (fs.existsSync(DEMO_STORE_PATH)) {
      const raw = fs.readFileSync(DEMO_STORE_PATH, "utf-8");
      memoryStore = JSON.parse(raw) as DemoStore;
      return memoryStore;
    }
  } catch {
    // Fall through to seed
  }

  const seeded = createInitialSeedStore();
  memoryStore = seeded;
  writeDemoStore(seeded);
  return seeded;
}

function writeDemoStore(store: DemoStore): void {
  memoryStore = store;
  try {
    const dir = path.dirname(DEMO_STORE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DEMO_STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Ignore on read-only filesystem; memoryStore stays updated
  }
}

async function getDbClient(preferServiceRole = false) {
  if (!isSupabaseConfiguredServer()) return null;
  if (preferServiceRole) {
    const svc = createServiceRoleClient();
    if (svc) return svc;
  }
  return await createServerSupabaseClient();
}

export function getDataMode(): "supabase" | "demo" {
  return isSupabaseConfiguredServer() ? "supabase" : "demo";
}

// ----------------------------------------------------------------------------
// SITE SETTINGS
// ----------------------------------------------------------------------------
export async function getSiteSettings(): Promise<SiteSettings> {
  const db = await getDbClient();
  if (!db) {
    return readDemoStore().settings;
  }

  const { data, error } = await db
    .from("site_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error || !data) {
    return createInitialSeedStore().settings;
  }

  return {
    ...createInitialSeedStore().settings,
    ...data,
    social_links: Array.isArray(data.social_links) ? data.social_links : [],
    default_seo_keywords: Array.isArray(data.default_seo_keywords)
      ? data.default_seo_keywords
      : [],
  } as SiteSettings;
}

export async function updateSiteSettings(
  patch: Partial<SiteSettings>
): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const next: SiteSettings = {
    ...current,
    ...patch,
    id: "default",
    updated_at: new Date().toISOString(),
  };

  const db = await getDbClient(true);
  if (!db) {
    const store = readDemoStore();
    store.settings = next;
    writeDemoStore(store);
    return next;
  }

  const { data, error } = await db
    .from("site_settings")
    .upsert(next, { onConflict: "id" })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Không thể lưu cài đặt: ${error.message}`);
  }
  return data as SiteSettings;
}

// ----------------------------------------------------------------------------
// LANDING PAGE CONTENT
// ----------------------------------------------------------------------------
export async function getLandingContent(): Promise<LandingContent> {
  const db = await getDbClient();
  if (!db) {
    return readDemoStore().content;
  }

  const { data, error } = await db
    .from("landing_content")
    .select("payload, updated_at")
    .eq("id", "default")
    .maybeSingle();

  const fallback = createInitialSeedStore().content;
  if (error || !data || !data.payload || Object.keys(data.payload).length === 0) {
    return fallback;
  }

  return {
    ...fallback,
    ...(data.payload as Partial<LandingContent>),
    updated_at: data.updated_at || fallback.updated_at,
  };
}

export async function updateLandingContent(
  patch: Partial<LandingContent>
): Promise<LandingContent> {
  const current = await getLandingContent();
  const next: LandingContent = {
    ...current,
    ...patch,
    updated_at: new Date().toISOString(),
  };

  const db = await getDbClient(true);
  if (!db) {
    const store = readDemoStore();
    store.content = next;
    writeDemoStore(store);
    return next;
  }

  const { error } = await db.from("landing_content").upsert(
    {
      id: "default",
      payload: next,
      updated_at: next.updated_at,
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(`Không thể lưu nội dung landing page: ${error.message}`);
  }
  return next;
}

// ----------------------------------------------------------------------------
// CAMERAS
// ----------------------------------------------------------------------------
export async function getCameras(options?: {
  includeHidden?: boolean;
}): Promise<Camera[]> {
  const includeHidden = options?.includeHidden ?? false;
  const db = await getDbClient();
  if (!db) {
    const cameras = readDemoStore().cameras;
    const filtered = includeHidden
      ? cameras
      : cameras.filter((c) => c.status !== "hidden");
    return [...filtered].sort((a, b) => a.sort_order - b.sort_order);
  }

  let query = db.from("cameras").select("*").order("sort_order", { ascending: true });
  if (!includeHidden) {
    query = query.neq("status", "hidden");
  }

  const { data, error } = await query;
  if (error || !data) {
    return createInitialSeedStore().cameras;
  }
  return data as Camera[];
}

export async function getCameraBySlug(slug: string): Promise<Camera | null> {
  const db = await getDbClient();
  if (!db) {
    return readDemoStore().cameras.find((c) => c.slug === slug) || null;
  }

  const { data, error } = await db
    .from("cameras")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return data as Camera;
}

export async function getCameraById(id: string): Promise<Camera | null> {
  const db = await getDbClient();
  if (!db) {
    return readDemoStore().cameras.find((c) => c.id === id) || null;
  }

  const { data, error } = await db
    .from("cameras")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return data as Camera;
}

export async function saveCamera(
  input: Omit<Camera, "id" | "created_at" | "updated_at"> & { id?: string }
): Promise<Camera> {
  const now = new Date().toISOString();
  const db = await getDbClient(true);

  if (!db) {
    const store = readDemoStore();
    if (input.id) {
      const idx = store.cameras.findIndex((c) => c.id === input.id);
      if (idx >= 0) {
        const updated: Camera = {
          ...store.cameras[idx],
          ...input,
          id: input.id,
          updated_at: now,
        };
        store.cameras[idx] = updated;
        writeDemoStore(store);
        return updated;
      }
    }

    const created: Camera = {
      ...input,
      id: input.id || `cam-${crypto.randomUUID().slice(0, 8)}`,
      created_at: now,
      updated_at: now,
    };
    store.cameras.push(created);
    writeDemoStore(store);
    return created;
  }

  if (input.id) {
    const { data, error } = await db
      .from("cameras")
      .update({ ...input, updated_at: now })
      .eq("id", input.id)
      .select("*")
      .single();
    if (error) throw new Error(`Không thể cập nhật thiết bị: ${error.message}`);
    return data as Camera;
  }

  const payload = { ...input };
  delete payload.id;
  const { data, error } = await db
    .from("cameras")
    .insert(payload)
    .select("*")
    .single();
  if (error) throw new Error(`Không thể thêm thiết bị: ${error.message}`);
  return data as Camera;
}

export async function deleteCamera(id: string): Promise<void> {
  const db = await getDbClient(true);
  if (!db) {
    const store = readDemoStore();
    store.cameras = store.cameras.filter((c) => c.id !== id);
    writeDemoStore(store);
    return;
  }

  const { error } = await db.from("cameras").delete().eq("id", id);
  if (error) throw new Error(`Không thể xóa thiết bị: ${error.message}`);
}

// ----------------------------------------------------------------------------
// BOOKINGS (Lịch cho thuê máy)
// ----------------------------------------------------------------------------
export async function getBookings(options?: {
  publicBusyOnly?: boolean;
}): Promise<Booking[]> {
  const db = await getDbClient(!options?.publicBusyOnly);
  if (!db) {
    const all = readDemoStore().bookings;
    return [...all].sort((a, b) => b.start_date.localeCompare(a.start_date));
  }

  if (options?.publicBusyOnly) {
    const { data, error } = await db.rpc("get_camera_busy_dates");
    if (error || !data || !Array.isArray(data)) return [];
    return data.map(
      (
        row: {
          camera_id: string;
          start_date: string;
          end_date: string;
          status: Booking["status"];
        },
        idx: number
      ) => ({
        id: `busy-${idx}`,
        booking_code: "",
        camera_id: row.camera_id,
        camera_name: "",
        customer_name: "",
        customer_phone: "",
        start_date: row.start_date,
        end_date: row.end_date,
        pickup_time: "08:00",
        return_time: "20:00",
        rental_days: 1,
        addons: [],
        total_price: 0,
        deposit_amount: 0,
        deposit_paid: false,
        delivery_method: "pickup",
        status: row.status,
        source: "website",
        created_at: "",
        updated_at: "",
      })
    ) as Booking[];
  }

  const { data, error } = await db
    .from("bookings")
    .select("*")
    .order("start_date", { ascending: false });

  if (error || !data) return [];
  return data as Booking[];
}

export async function createBooking(
  input: Omit<Booking, "id" | "created_at" | "updated_at">,
  options?: { isPublicRequest?: boolean }
): Promise<Booking> {
  const now = new Date().toISOString();
  const db = await getDbClient(!options?.isPublicRequest);

  if (!db) {
    const store = readDemoStore();
    const created: Booking = {
      ...input,
      id: `bk-${crypto.randomUUID().slice(0, 8)}`,
      created_at: now,
      updated_at: now,
    };
    store.bookings.unshift(created);
    writeDemoStore(store);
    return created;
  }

  // Public anon requests omit .select("*") so strict RLS doesn't require anon SELECT on bookings
  if (options?.isPublicRequest) {
    const { error } = await db.from("bookings").insert(input);
    if (error) throw new Error(`Không thể tạo đơn đặt máy: ${error.message}`);
    return {
      ...input,
      id: input.booking_code,
      created_at: now,
      updated_at: now,
    };
  }

  const { data, error } = await db
    .from("bookings")
    .insert(input)
    .select("*")
    .single();

  if (error) throw new Error(`Không thể tạo đơn đặt máy: ${error.message}`);
  return data as Booking;
}

export async function updateBooking(
  id: string,
  patch: Partial<Booking>
): Promise<Booking> {
  const now = new Date().toISOString();
  const db = await getDbClient(true);

  if (!db) {
    const store = readDemoStore();
    const idx = store.bookings.findIndex((b) => b.id === id);
    if (idx < 0) throw new Error("Không tìm thấy đơn đặt lịch.");
    const updated: Booking = {
      ...store.bookings[idx],
      ...patch,
      id,
      updated_at: now,
    };
    store.bookings[idx] = updated;
    writeDemoStore(store);
    return updated;
  }

  const { data, error } = await db
    .from("bookings")
    .update({ ...patch, updated_at: now })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(`Không thể cập nhật đơn đặt lịch: ${error.message}`);
  return data as Booking;
}

export async function deleteBooking(id: string): Promise<void> {
  const db = await getDbClient(true);
  if (!db) {
    const store = readDemoStore();
    store.bookings = store.bookings.filter((b) => b.id !== id);
    writeDemoStore(store);
    return;
  }

  const { error } = await db.from("bookings").delete().eq("id", id);
  if (error) throw new Error(`Không thể xóa đơn đặt lịch: ${error.message}`);
}

// ----------------------------------------------------------------------------
// BLOG POSTS (WordPress-style CMS & SEO)
// ----------------------------------------------------------------------------
export async function getPosts(options?: {
  publishedOnly?: boolean;
}): Promise<Post[]> {
  const publishedOnly = options?.publishedOnly ?? false;
  const db = await getDbClient();

  if (!db) {
    const all = readDemoStore().posts;
    const filtered = publishedOnly
      ? all.filter((p) => p.status === "published")
      : all;
    return [...filtered].sort((a, b) =>
      (b.published_at || b.updated_at).localeCompare(a.published_at || a.updated_at)
    );
  }

  let query = db
    .from("posts")
    .select("*")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (publishedOnly) {
    query = query.eq("status", "published");
  }

  const { data, error } = await query;
  if (error || !data) {
    return publishedOnly
      ? createInitialSeedStore().posts.filter((p) => p.status === "published")
      : createInitialSeedStore().posts;
  }
  return data as Post[];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const db = await getDbClient();
  if (!db) {
    return readDemoStore().posts.find((p) => p.slug === slug) || null;
  }

  const { data, error } = await db
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return data as Post;
}

export async function savePost(
  input: Omit<Post, "id" | "created_at" | "updated_at"> & { id?: string }
): Promise<Post> {
  const now = new Date().toISOString();
  const publishedAt =
    input.status === "published" ? input.published_at || now : input.published_at;

  const db = await getDbClient(true);
  if (!db) {
    const store = readDemoStore();
    if (input.id) {
      const idx = store.posts.findIndex((p) => p.id === input.id);
      if (idx >= 0) {
        const updated: Post = {
          ...store.posts[idx],
          ...input,
          id: input.id,
          published_at: publishedAt,
          updated_at: now,
        };
        store.posts[idx] = updated;
        writeDemoStore(store);
        return updated;
      }
    }

    const created: Post = {
      ...input,
      id: input.id || `post-${crypto.randomUUID().slice(0, 8)}`,
      published_at: publishedAt,
      created_at: now,
      updated_at: now,
    };
    store.posts.unshift(created);
    writeDemoStore(store);
    return created;
  }

  if (input.id) {
    const { data, error } = await db
      .from("posts")
      .update({ ...input, published_at: publishedAt, updated_at: now })
      .eq("id", input.id)
      .select("*")
      .single();
    if (error) throw new Error(`Không thể cập nhật bài viết: ${error.message}`);
    return data as Post;
  }

  const payload = { ...input, published_at: publishedAt };
  delete payload.id;
  const { data, error } = await db
    .from("posts")
    .insert(payload)
    .select("*")
    .single();
  if (error) throw new Error(`Không thể tạo bài viết: ${error.message}`);
  return data as Post;
}

export async function deletePost(id: string): Promise<void> {
  const db = await getDbClient(true);
  if (!db) {
    const store = readDemoStore();
    store.posts = store.posts.filter((p) => p.id !== id);
    writeDemoStore(store);
    return;
  }

  const { error } = await db.from("posts").delete().eq("id", id);
  if (error) throw new Error(`Không thể xóa bài viết: ${error.message}`);
}
