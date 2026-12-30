import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
if (!supabaseUrl || !anonKey || !serviceKey) {
  throw new Error("Missing Supabase Edge Function secrets");
}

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
const admin = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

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

  if (!origin || !isAllowedOrigin(origin)) {
    return respond({ error: "origin_not_allowed" }, 403);
  }
  headers["Access-Control-Allow-Origin"] = origin;
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return respond({ error: "method_not_allowed" }, 405);

  try {
    const authorization = req.headers.get("authorization") || "";
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) return respond({ error: "authentication_required" }, 401);

    const token = match[1];
    const userClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(token);
    if (userError || !userData.user) {
      return respond({ error: "authentication_required" }, 401);
    }

    const raw = await req.text();
    if (raw.length > 2048) return respond({ error: "request_too_large" }, 413);
    let payload: unknown;
    try { payload = JSON.parse(raw); } catch { return respond({ error: "invalid_json" }, 400); }
    const bookId = (payload as { bookId?: unknown })?.bookId;
    const assetType = (payload as { assetType?: unknown })?.assetType ?? "book";
    if (assetType !== "book" && assetType !== "audio") return respond({ error: "invalid_asset_type" }, 400);
    if (typeof bookId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bookId)) {
      return respond({ error: "invalid_book_id" }, 400);
    }

    const { data: grant, error: grantError } = await admin
      .from("czechly_edu_access_grants")
      .select("id")
      .eq("user_id", userData.user.id)
      .eq("book_id", bookId)
      .is("revoked_at", null)
      .maybeSingle();
    if (grantError) throw grantError;
    if (!grant) return respond({ error: "book_access_required" }, 403);

    const { data: asset, error: assetError } = await admin
      .from("czechly_edu_private_assets")
      .select("full_content_path,audio_path")
      .eq("product_id", bookId)
      .maybeSingle();
    if (assetError) throw assetError;
    const objectPath = assetType === "audio" ? asset?.audio_path : asset?.full_content_path;
    if (!objectPath) return respond({ error: assetType === "audio" ? "audio_unavailable" : "book_content_unavailable" }, 404);

    const expiresIn = 1800;
    const { data: signed, error: signedError } = await admin.storage
      .from("czechly-edu-private")
      .createSignedUrl(objectPath, expiresIn);
    if (signedError || !signed?.signedUrl) throw signedError || new Error("Unable to sign content URL");

    return respond({ url: signed.signedUrl, expiresIn });
  } catch {
    // Do not leak database, storage, or service-role details to callers.
    return respond({ error: "content_delivery_unavailable" }, 503);
  }
});
