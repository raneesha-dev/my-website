import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const DEFAULT_ORIGINS = [
  "https://naturachem.lk",
  "https://www.naturachem.lk",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

function getAllowedOrigins(): string[] {
  const extra = (Deno.env.get("ALLOWED_ORIGINS") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return [...new Set([...DEFAULT_ORIGINS, ...extra])];
}

function makeHeaders(origin: string | null): Record<string, string> {
  const allowed = getAllowedOrigins();
  const allowOrigin = origin && allowed.includes(origin) ? origin : allowed[0];
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-access-key",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  };
}

// Sliding-window in-memory rate limiter per IP
const reqBuckets = new Map<string, number[]>();
const failBuckets = new Map<string, number[]>();

function isRateLimited(bucket: Map<string, number[]>, key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (bucket.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= max) {
    bucket.set(key, hits);
    return true;
  }
  hits.push(now);
  bucket.set(key, hits);
  return false;
}

function recordFailure(key: string, windowMs: number) {
  const now = Date.now();
  const hits = (failBuckets.get(key) || []).filter((t) => now - t < windowMs);
  hits.push(now);
  failBuckets.set(key, hits);
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const cleanStr = (v: unknown, maxLen = 300): string =>
  String(v ?? "").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);

const safeUrl = (v: unknown): string => {
  const s = cleanStr(v, 500);
  if (!s) return "";
  if (/^(javascript|data|vbscript):/i.test(s)) return "";
  return s;
};

const cleanNum = (v: unknown, min = 0, max = 10_000_000, def = 0): number => {
  const n = Number(v);
  if (!Number.isFinite(n)) return def;
  return Math.max(min, Math.min(max, Math.round(n)));
};

Deno.serve(async (req) => {
  const headers = makeHeaders(req.headers.get("origin"));
  const jsonRes = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { ...headers, "Content-Type": "application/json" },
    });

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers });
  }
  if (req.method !== "POST") {
    return jsonRes({ error: "Method not allowed" }, 405);
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("cf-connecting-ip") ||
    "unknown";

  if (isRateLimited(reqBuckets, clientIp, 60, 60_000)) {
    return jsonRes({ error: "Too many requests. Please wait a minute." }, 429);
  }
  const recentFails = (failBuckets.get(clientIp) || []).filter((t) => Date.now() - t < 300_000);
  if (recentFails.length >= 8) {
    return jsonRes({ error: "Too many failed attempts. Try again in 5 minutes." }, 429);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    const accessKey = cleanStr(req.headers.get("x-access-key"), 128);
    if (!accessKey || accessKey.length < 6) {
      recordFailure(clientIp, 300_000);
      return jsonRes({ error: "Missing or invalid access key" }, 401);
    }

    const keyHash = await sha256Hex(accessKey);
    // Prefer hashed lookup; fall back to legacy plaintext key if key_hash not yet migrated
    let { data: keyRow } = await adminClient
      .from("access_keys")
      .select("id, name, role, share_percent, active")
      .eq("key_hash", keyHash)
      .eq("active", true)
      .maybeSingle();

    if (!keyRow) {
      const legacy = await adminClient
        .from("access_keys")
        .select("id, name, role, share_percent, active")
        .eq("key", accessKey)
        .eq("active", true)
        .maybeSingle();
      keyRow = legacy.data;
    }

    if (!keyRow) {
      recordFailure(clientIp, 300_000);
      return jsonRes({ error: "Invalid or inactive access key" }, 403);
    }

    const isAdmin = keyRow.role === "admin";
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return jsonRes({ error: "Invalid JSON body" }, 400);
    }
    const { action, payload } = body as { action?: string; payload?: Record<string, unknown> };

    if (action === "login") {
      return jsonRes({
        user: {
          id: keyRow.id || keyRow.name,
          name: keyRow.name,
          role: keyRow.role,
          share_percent: keyRow.share_percent,
        },
      });
    }

    if (action === "load_all") {
      const memberKey = String(keyRow.id || keyRow.name);
      const [products, settings, costs, members, sales] = await Promise.all([
        adminClient.from("products").select("*").order("id"),
        adminClient.from("site_settings").select("*").eq("id", "main").maybeSingle(),
        isAdmin ? adminClient.from("product_costs").select("*") : Promise.resolve({ data: [] }),
        isAdmin ? adminClient.from("members").select("id, name, role, share_percent, created_at").order("name") : Promise.resolve({ data: [] }),
        isAdmin
          ? adminClient.from("sales").select("*").order("sold_at", { ascending: false }).limit(200)
          : adminClient.from("sales").select("*").eq("member_id", memberKey).order("sold_at", { ascending: false }).limit(100),
      ]);
      return jsonRes({
        products: products.data || [],
        settings: settings.data?.data || {},
        costs: costs.data || [],
        members: members.data || [],
        sales: sales.data || [],
      });
    }

    if (action === "insert_sale") {
      if (!payload || typeof payload !== "object") return jsonRes({ error: "Invalid payload" }, 400);
      const productName = cleanStr(payload.product, 200);
      if (!productName) return jsonRes({ error: "Product is required" }, 400);
      const { error } = await adminClient.from("sales").insert({
        member_id: String(keyRow.id || keyRow.name),
        product_id: cleanStr(payload.product_id, 64) || null,
        product: productName,
        qty: cleanNum(payload.qty, 1, 1000, 1),
        unit_price: cleanNum(payload.unit_price, 0, 1_000_000, 0),
        discount: cleanNum(payload.discount, 0, 1_000_000, 0),
        delivery: cleanNum(payload.delivery, 0, 100_000, 0),
        cost_total: cleanNum(payload.cost_total, 0, 10_000_000, 0),
        note: cleanStr(payload.note, 300),
      });
      if (error) throw error;
      return jsonRes({ ok: true });
    }

    // Admin-only operations
    if (!isAdmin) {
      return jsonRes({ error: "Admin role required" }, 403);
    }

    if (action === "upsert_product") {
      if (!payload || typeof payload !== "object") return jsonRes({ error: "Invalid payload" }, 400);
      const id = cleanStr(payload.id, 64);
      const name = cleanStr(payload.name, 200);
      if (!id || !name) return jsonRes({ error: "Product id and name are required" }, 400);
      const row: Record<string, unknown> = {
        id,
        name,
        price: cleanNum(payload.price, 0, 1_000_000, 0),
        sale_price: payload.sale_price === null || payload.sale_price === "" || payload.sale_price === undefined
          ? null
          : cleanNum(payload.sale_price, 0, 1_000_000, 0),
        delivery: cleanNum(payload.delivery, 0, 100_000, 250),
        active: payload.active !== false,
        updated_at: new Date().toISOString(),
      };
      if (payload.brand !== undefined) row.brand = cleanStr(payload.brand, 100);
      if (payload.category !== undefined) row.category = cleanStr(payload.category, 64);
      if (payload.badge !== undefined) row.badge = cleanStr(payload.badge, 64);
      if (payload.description !== undefined) row.description = cleanStr(payload.description, 1000);
      if (payload.image !== undefined) row.image = safeUrl(payload.image);
      if (payload.url !== undefined) row.url = safeUrl(payload.url);

      const { error } = await adminClient.from("products").upsert(row);
      if (error) throw error;
      return jsonRes({ ok: true });
    }

    if (action === "import_products") {
      const list = Array.isArray(payload?.rows) ? payload.rows.slice(0, 500) : [];
      if (!list.length) return jsonRes({ error: "No products to import" }, 400);
      const rows = list
        .filter((p: Record<string, unknown>) => p && cleanStr(p.id, 64) && cleanStr(p.name, 200))
        .map((p: Record<string, unknown>) => ({
          id: cleanStr(p.id, 64),
          brand: cleanStr(p.brand, 100),
          name: cleanStr(p.name, 200),
          category: cleanStr(p.category, 64),
          price: cleanNum(p.price, 0, 1_000_000, 0),
          sale_price: p.sale_price === null || p.sale_price === undefined ? null : cleanNum(p.sale_price, 0, 1_000_000, 0),
          delivery: cleanNum(p.delivery, 0, 100_000, 250),
          badge: cleanStr(p.badge, 64),
          description: cleanStr(p.description, 1000),
          image: safeUrl(p.image),
          url: safeUrl(p.url),
        }));
      const { error } = await adminClient.from("products").upsert(rows, { onConflict: "id", ignoreDuplicates: true });
      if (error) throw error;
      return jsonRes({ ok: true, count: rows.length });
    }

    if (action === "upsert_cost") {
      if (!payload || typeof payload !== "object") return jsonRes({ error: "Invalid payload" }, 400);
      const productId = cleanStr(payload.product_id, 64);
      if (!productId) return jsonRes({ error: "product_id is required" }, 400);
      const { error } = await adminClient.from("product_costs").upsert({
        product_id: productId,
        cost_price: cleanNum(payload.cost_price, 0, 1_000_000, 0),
      });
      if (error) throw error;
      return jsonRes({ ok: true });
    }

    if (action === "save_settings") {
      if (!payload || typeof payload !== "object") return jsonRes({ error: "Invalid payload" }, 400);
      const cleanSettings = {
        whatsappGroupUrl: safeUrl(payload.whatsappGroupUrl),
        orderNumbers: Array.isArray(payload.orderNumbers)
          ? payload.orderNumbers.slice(0, 10).map((n: Record<string, unknown>) => ({
              label: cleanStr(n?.label, 80),
              number: cleanStr(n?.number, 20).replace(/\D/g, ""),
            }))
          : [],
        brandName: cleanStr(payload.brandName, 100),
        brandStatement: cleanStr(payload.brandStatement, 250),
        heroBanners: Array.isArray(payload.heroBanners)
          ? payload.heroBanners.slice(0, 12).map((b: Record<string, unknown>) => ({
              title: cleanStr(b?.title, 120),
              subtitle: cleanStr(b?.subtitle, 240),
              image: safeUrl(b?.image),
            }))
          : [],
      };
      const { error } = await adminClient.from("site_settings").upsert({ id: "main", data: cleanSettings });
      if (error) throw error;
      return jsonRes({ ok: true });
    }

    if (action === "upsert_member" || action === "insert_member") {
      if (!payload || typeof payload !== "object") return jsonRes({ error: "Invalid payload" }, 400);
      const id = cleanStr(payload.id, 64);
      const name = cleanStr(payload.name, 100);
      const role = payload.role === "admin" ? "admin" : "member";
      const share = cleanNum(payload.share_percent, 0, 100, 100);
      if (!id || !name) return jsonRes({ error: "Member id and name are required" }, 400);
      const { error } = await adminClient.from("members").upsert({ id, name, role, share_percent: share });
      if (error) throw error;
      return jsonRes({ ok: true });
    }

    return jsonRes({ error: "Unknown action" }, 400);
  } catch (err) {
    console.error("admin-api error:", err);
    return jsonRes({ error: "Internal server error" }, 500);
  }
});
