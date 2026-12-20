import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const allowedSizes = new Set(["S", "M", "L", "XL"]);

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

function normalizeTextInput(
  value: unknown,
  maxLength: number,
  allowLineBreaks: boolean,
  allowEmpty = false,
) {
  if (typeof value !== "string") return null;
  const normalized = value.normalize("NFC").trim();
  let hasForbiddenControl = false;
  for (const character of normalized) {
    const code = character.charCodeAt(0);
    if (
      (code <= 31 || code === 127) &&
      !(allowLineBreaks && (code === 9 || code === 10 || code === 13))
    ) {
      hasForbiddenControl = true;
      break;
    }
  }
  if (
    (!normalized && !allowEmpty) ||
    normalized.length > maxLength ||
    hasForbiddenControl
  ) {
    return null;
  }
  return normalized;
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
  const publicAppUrl = Deno.env.get("PUBLIC_APP_URL");
  if (!supabaseUrl || !serviceRoleKey || !publicAppUrl) {
    return jsonResponse(500, { error: "Order service is not configured." });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse(400, { error: "Invalid request body." });
  }
  if (typeof rawBody !== "object" || rawBody === null || Array.isArray(rawBody)) {
    return jsonResponse(400, { error: "Invalid request body." });
  }

  const body = rawBody as {
    customer?: {
      name?: unknown;
      phone?: unknown;
      address?: unknown;
      notes?: unknown;
    };
    items?: unknown;
  };
  const customer = body.customer;
  const name = normalizeTextInput(customer?.name, 120, false);
  const phone = normalizeTextInput(customer?.phone, 40, false);
  const address = normalizeTextInput(customer?.address, 1000, true);
  const notes = normalizeTextInput(customer?.notes ?? "", 1000, true, true);

  if (
    !name ||
    !phone ||
    !/^[+0-9().\s-]+$/.test(phone) ||
    phone.replace(/\D/g, "").length < 6 ||
    !address ||
    notes === null
  ) {
    return jsonResponse(400, { error: "Check the customer details and try again." });
  }

  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30) {
    return jsonResponse(400, { error: "Your cart is empty or contains too many items." });
  }

  const items = [];
  for (const rawItem of body.items as unknown[]) {
    if (
      typeof rawItem !== "object" ||
      rawItem === null ||
      Array.isArray(rawItem)
    ) {
      return jsonResponse(400, { error: "One or more cart items are invalid." });
    }

    const item = rawItem as Record<string, unknown>;
    if (
      typeof item.product_slug !== "string" ||
      !/^[a-z0-9-]{1,100}$/.test(item.product_slug) ||
      typeof item.size !== "string" ||
      !allowedSizes.has(item.size) ||
      typeof item.quantity !== "number" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 10
    ) {
      return jsonResponse(400, { error: "One or more cart items are invalid." });
    }

    items.push({
      product_slug: item.product_slug,
      size: item.size,
      quantity: item.quantity,
    });
  }

  let appBaseUrl: URL;
  try {
    appBaseUrl = new URL(publicAppUrl.endsWith("/") ? publicAppUrl : `${publicAppUrl}/`);
    if (appBaseUrl.protocol !== "https:" && appBaseUrl.hostname !== "localhost") {
      return jsonResponse(500, { error: "Order tracking URL is not configured securely." });
    }
  } catch {
    return jsonResponse(500, { error: "Order tracking URL is not configured." });
  }

  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const trackingToken = bytesToHex(tokenBytes);
  const trackingTokenHash = await sha256Hex(trackingToken);
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const authorization = request.headers.get("Authorization");
  const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!accessToken) {
    return jsonResponse(401, { error: "Sign in before placing an order." });
  }

  const { data: authData, error: authError } =
    await supabase.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return jsonResponse(401, { error: "Your session is invalid. Sign in again." });
  }

  const { data: order, error } = await supabase.rpc("create_store_order", {
    p_customer_name: name,
    p_customer_phone: phone,
    p_delivery_address: address,
    p_customer_notes: notes,
    p_tracking_token_hash: trackingTokenHash,
    p_customer_user_id: authData.user.id,
    p_items: items,
  });

  if (error || !order) {
    if (error?.code === "22023") {
      return jsonResponse(409, {
        error: "A selected size is unavailable. Refresh your cart and try again.",
      });
    }
    console.error("create_store_order failed", error?.code ?? "empty response");
    return jsonResponse(500, { error: "The order could not be saved. Please try again." });
  }

  const trackingUrl = new URL(`track/${trackingToken}`, appBaseUrl).toString();
  return jsonResponse(200, {
    trackingUrl,
    orderNumber: order.order_number,
  });
});
