import Stripe from "npm:stripe@17.7.0";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY");
if (!supabaseUrl || !anonKey || !serviceKey || !stripeSecret) {
  throw new Error("Missing required payment Edge Function secrets");
}
const stripe = new Stripe(stripeSecret, { httpClient: Stripe.createFetchHttpClient() });
const admin = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const allowedOrigins = new Set([
  "https://czechly-sigma.vercel.app",
  "https://czechly-cz.github.io",
]);
const isAllowedOrigin = (origin: string | null) => {
  if (!origin) return false;
  if (allowedOrigins.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === "https:" && parsed.port === "" &&
      parsed.hostname.startsWith("czechly-") && parsed.hostname.endsWith(".vercel.app");
  } catch { return false; }
};

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  const respond = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers });
  if (!origin || !isAllowedOrigin(origin)) return respond({ error: "origin_not_allowed" }, 403);
  headers["Access-Control-Allow-Origin"] = origin;
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return respond({ error: "method_not_allowed" }, 405);

  let orderId: string | null = null;
  try {
    const authorization = req.headers.get("authorization") || "";
    const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) return respond({ error: "authentication_required" }, 401);
    const userClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(token);
    const user = userData.user;
    if (userError || !user || !user.email || !user.email_confirmed_at) return respond({ error: "verified_email_required" }, 401);

    const raw = await req.text();
    if (raw.length > 2048) return respond({ error: "request_too_large" }, 413);
    let payload: unknown;
    try { payload = JSON.parse(raw); } catch { return respond({ error: "invalid_json" }, 400); }
    const productId = (payload as { productId?: unknown })?.productId;
    const currency = (payload as { currency?: unknown })?.currency;
    if (typeof productId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId) ||
        typeof currency !== "string" || !["UAH","CZK","EUR","GBP"].includes(currency)) {
      return respond({ error: "invalid_order" }, 400);
    }

    const [{ data: product, error: productError }, { data: price, error: priceError }] = await Promise.all([
      admin.from("czechly_edu_products").select("id,kind,slug,title,status")
        .eq("id", productId).eq("status", "published").maybeSingle(),
      admin.from("czechly_edu_product_prices").select("amount_minor")
        .eq("product_id", productId).eq("currency", currency).maybeSingle(),
    ]);
    if (productError || priceError) throw productError || priceError;
    if (!product || !price || !Number.isSafeInteger(price.amount_minor) || price.amount_minor <= 0) {
      return respond({ error: "product_or_price_unavailable" }, 404);
    }
    const { data: bundleItems, error: bundleError } = product.kind === "bundle"
      ? await admin.from("czechly_edu_bundle_items").select("book_id").eq("bundle_id", productId)
      : { data: [], error: null };
    if (bundleError) throw bundleError;
    if (product.kind === "bundle" && (!bundleItems || bundleItems.length === 0)) {
      return respond({ error: "bundle_has_no_books" }, 409);
    }

    const { data: createdOrder, error: orderError } = await admin.rpc("czechly_edu_create_card_order", {
      p_user_id: user.id,
      p_product_id: productId,
      p_currency: currency,
      p_customer_email: user.email,
    });
    if (orderError || typeof createdOrder !== "string") throw orderError || new Error("Order creation failed");
    orderId = createdOrder;

    const language = String(user.user_metadata?.uiLang || "cs").toLowerCase();
    const locale = (["cs","ru","en"].includes(language) ? language : "auto") as "cs"|"ru"|"en"|"auto";
    const title = product.title?.[locale] || product.title?.cs || product.slug;
    const siteBase = origin === "https://czechly-cz.github.io" ? origin + "/czechly" : origin;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      locale,
      customer_email: user.email,
      client_reference_id: orderId,
      line_items: [{
        quantity: 1,
        price_data: {
          currency: currency.toLowerCase(),
          unit_amount: price.amount_minor,
          product_data: { name: title },
        },
      }],
      metadata: {
        order_id: orderId,
        user_id: user.id,
        product_id: productId,
        currency,
      },
      payment_intent_data: {
        metadata: { order_id: orderId, user_id: user.id, product_id: productId },
      },
      success_url: siteBase + "/edu/?payment=success&order_id=" + encodeURIComponent(orderId),
      cancel_url: siteBase + "/edu/?payment=cancelled&order_id=" + encodeURIComponent(orderId),
    }, { idempotencyKey: "czechly-edu-order-" + orderId });

    if (!session.url) throw new Error("Stripe did not return a checkout URL");
    const { error: updateError } = await admin.from("czechly_edu_orders")
      .update({ provider_reference: session.id, payment_url: session.url })
      .eq("id", orderId).eq("payment_provider", "stripe");
    if (updateError) throw updateError;
    return respond({ checkoutUrl: session.url, orderId });
  } catch {
    if (orderId) {
      await admin.from("czechly_edu_orders")
        .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
        .eq("id", orderId).eq("status", "pending_payment");
    }
    return respond({ error: "checkout_unavailable" }, 503);
  }
});
