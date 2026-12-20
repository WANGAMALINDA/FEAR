import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(value: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return bytesToHex(new Uint8Array(digest));
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed." });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(500, { error: "Tracking service is not configured." });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse(400, { error: "Invalid tracking link." });
  }
  if (typeof rawBody !== "object" || rawBody === null || Array.isArray(rawBody)) {
    return jsonResponse(400, { error: "Invalid tracking link." });
  }
  const body = rawBody as { token?: unknown; orderId?: unknown };

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  let orderQuery = supabase
    .from("orders")
    .select("id, order_number, status, created_at, updated_at");

  if (typeof body.token === "string" && /^[0-9a-f]{64}$/.test(body.token)) {
    const trackingTokenHash = await sha256Hex(body.token);
    orderQuery = orderQuery.eq("tracking_token_hash", trackingTokenHash);
  } else if (
    typeof body.orderId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      body.orderId,
    )
  ) {
    const authorization = request.headers.get("Authorization");
    const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!accessToken) {
      return jsonResponse(401, { error: "Sign in to track this order." });
    }

    const { data: authData, error: authError } =
      await supabase.auth.getUser(accessToken);
    if (authError || !authData.user) {
      return jsonResponse(401, { error: "Your session is invalid. Sign in again." });
    }
    orderQuery = orderQuery
      .eq("id", body.orderId)
      .eq("customer_user_id", authData.user.id);
  } else {
    return jsonResponse(404, { error: "This tracking link is invalid or expired." });
  }

  const { data: order, error } = await orderQuery.maybeSingle();

  if (error) {
    console.error("track-order lookup failed", error.code);
    return jsonResponse(500, { error: "Tracking is temporarily unavailable." });
  }
  if (!order) {
    return jsonResponse(404, { error: "This tracking link is invalid or expired." });
  }

  const { data: events, error: eventError } = await supabase
    .from("order_status_events")
    .select("id, status, public_message, created_at")
    .eq("order_id", order.id)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (eventError) {
    console.error("track-order events lookup failed", eventError.code);
    return jsonResponse(500, { error: "Tracking is temporarily unavailable." });
  }

  return jsonResponse(200, {
    orderNumber: order.order_number,
    status: order.status,
    createdAt: order.created_at,
    updatedAt: order.updated_at,
    events: events ?? [],
  });
});
