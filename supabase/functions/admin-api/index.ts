import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-access-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    const accessKey = req.headers.get("x-access-key")?.trim() || "";
    if (!accessKey) {
      return new Response(JSON.stringify({ error: "Missing access key" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: keyRow, error: keyErr } = await adminClient
      .from("access_keys")
      .select("key, name, role, share_percent, active")
      .eq("key", accessKey)
      .eq("active", true)
      .maybeSingle();

    if (keyErr || !keyRow) {
      return new Response(JSON.stringify({ error: "Invalid or inactive access key" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isAdmin = keyRow.role === "admin";
    const body = await req.json();
    const { action, payload } = body || {};

    if (action === "login") {
      return new Response(
        JSON.stringify({ user: { id: keyRow.key, name: keyRow.name, role: keyRow.role, share_percent: keyRow.share_percent } }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "load_all") {
      const [products, settings, costs, members, sales] = await Promise.all([
        adminClient.from("products").select("*").order("id"),
        adminClient.from("site_settings").select("*").eq("id", "main").maybeSingle(),
        isAdmin ? adminClient.from("product_costs").select("*") : Promise.resolve({ data: [] }),
        isAdmin ? adminClient.from("members").select("*") : Promise.resolve({ data: [] }),
        isAdmin
          ? adminClient.from("sales").select("*").order("sold_at", { ascending: false }).limit(200)
          : adminClient.from("sales").select("*").eq("member_id", keyRow.key).order("sold_at", { ascending: false }).limit(100),
      ]);
      return new Response(
        JSON.stringify({
          products: products.data || [],
          settings: settings.data?.data || {},
          costs: costs.data || [],
          members: members.data || [],
          sales: sales.data || [],
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "insert_sale") {
      const { error } = await adminClient.from("sales").insert({
        member_id: keyRow.key,
        product_id: payload.product_id,
        product: payload.product,
        qty: Number(payload.qty) || 1,
        unit_price: Number(payload.unit_price) || 0,
        discount: Number(payload.discount) || 0,
        delivery: Number(payload.delivery) || 0,
        cost_total: Number(payload.cost_total) || 0,
        note: String(payload.note || ""),
      });
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Admin-only operations
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Admin role required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "upsert_product") {
      const { error } = await adminClient.from("products").upsert(payload);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "upsert_cost") {
      const { error } = await adminClient.from("product_costs").upsert({
        product_id: payload.product_id,
        cost_price: Number(payload.cost_price) || 0,
      });
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "save_settings") {
      const { error } = await adminClient.from("site_settings").upsert({ id: "main", data: payload });
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message || "Server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
