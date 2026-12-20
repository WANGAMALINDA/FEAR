import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const allowedSizes = new Set(["S", "M", "L", "XL"]);

interface OrderItemSnapshot {
  product_name: string;
  colorway: string;
  size: string;
  quantity: number;
  line_total_minor: number;
}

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

function formatAmount(amountMinor: number, currency: string) {
  const amount = (amountMinor / 100).toFixed(2);
  return currency === "ZAR" ? `R${amount}` : `${currency} ${amount}`;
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

  let body: {
    customer?: {
      name?: unknown;
      phone?: unknown;
      address?: unknown;
      notes?: unknown;
    };
    items?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return jsonResponse(400, { error: "Invalid request body." });
  }

  const customer = body.customer;
  const name = typeof customer?.name === "string" ? customer.name.trim() : "";
  const phone = typeof customer?.phone === "string" ? customer.phone.trim() : "";
  const address =
    typeof customer?.address === "string" ? customer.address.trim() : "";
  const notes =
    typeof customer?.notes === "string" ? customer.notes.trim() : "";

  if (
    !name ||
    name.length > 120 ||
    !phone ||
    phone.length > 40 ||
    !address ||
    address.length > 1000 ||
    notes.length > 1000
  ) {
    return jsonResponse(400, { error: "Check the customer details and try again." });
  }

  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30) {
    return jsonResponse(400, { error: "Your cart is empty or contains too many items." });
  }

  const items = [];
  for (const item of body.items) {
    if (
      typeof item !== "object" ||
      item === null ||
      typeof item.product_slug !== "string" ||
      !/^[a-z0-9-]{1,100}$/.test(item.product_slug) ||
      typeof item.size !== "string" ||
      !allowedSizes.has(item.size) ||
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

  const { data: order, error } = await supabase.rpc("create_store_order", {
    p_customer_name: name,
    p_customer_phone: phone,
    p_delivery_address: address,
    p_customer_notes: notes,
    p_tracking_token_hash: trackingTokenHash,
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
  const orderItems = order.items as OrderItemSnapshot[];
  const itemLines = orderItems
    .map(
      (item) =>
        `• ${item.product_name} (${item.colorway}), size ${item.size} × ${item.quantity} — ${formatAmount(item.line_total_minor, order.currency)}`,
    )
    .join("\n");
  const message = [
    "Hi FEAR, I’d like to confirm this order:",
    `Order #${order.order_number}`,
    "",
    itemLines,
    "",
    `Subtotal: ${formatAmount(order.subtotal_minor, order.currency)}`,
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Delivery address: ${address}`,
    notes ? `Notes: ${notes}` : "",
    `Track your order: ${trackingUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  return jsonResponse(200, {
    trackingUrl,
    whatsappMessage: message,
  });
});
