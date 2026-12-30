import Stripe from "npm:stripe@17.7.0";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY");
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
if (!supabaseUrl || !serviceKey || !stripeSecret || !webhookSecret) {
  throw new Error("Missing Stripe webhook secrets");
}
const stripe = new Stripe(stripeSecret, { httpClient: Stripe.createFetchHttpClient() });
const cryptoProvider = Stripe.createSubtleCryptoProvider();
const admin = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  let event: Stripe.Event;
  try {
    const rawBody = await req.text();
    if (rawBody.length > 1024 * 1024) return new Response("Payload too large", { status: 413 });
    event = await stripe.webhooks.constructEventAsync(
      rawBody, signature, webhookSecret, undefined, cryptoProvider
    );
  } catch {
    return new Response("Invalid Stripe signature", { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed" ||
        event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status !== "paid") {
        return Response.json({ received: true, pending: true });
      }
      const orderId = session.metadata?.order_id;
      if (!orderId || session.mode !== "payment") {
        return new Response("Missing order metadata", { status: 400 });
      }
      const { error } = await admin.rpc("czechly_edu_mark_card_paid", {
        p_order_id: orderId,
        p_session_id: session.id,
      });
      if (error) throw error;
    } else if (event.type === "charge.refunded") {
      const charge = event.data.object as Stripe.Charge;
      if (charge.amount_refunded >= charge.amount && charge.payment_intent) {
        const paymentIntentId = typeof charge.payment_intent === "string"
          ? charge.payment_intent : charge.payment_intent.id;
        const sessions = await stripe.checkout.sessions.list({ payment_intent: paymentIntentId, limit: 1 });
        const session = sessions.data[0];
        const orderId = session?.metadata?.order_id;
        if (session && orderId) {
          const { error } = await admin.rpc("czechly_edu_mark_card_refunded", {
            p_order_id: orderId,
            p_session_id: session.id,
            p_refund_id: charge.refunds?.data?.[0]?.id || charge.id,
          });
          if (error) throw error;
        }
      }
    } else if (event.type === "checkout.session.async_payment_failed" ||
               event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.order_id;
      if (orderId) {
        const { error } = await admin.from("czechly_edu_orders")
          .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
          .eq("id", orderId)
          .eq("provider_reference", session.id)
          .eq("status", "pending_payment");
        if (error) throw error;
      }
    }
    return Response.json({ received: true });
  } catch {
    // A non-2xx response makes Stripe retry delivery; fulfillment RPC is idempotent.
    return new Response("Webhook processing failed", { status: 500 });
  }
});
