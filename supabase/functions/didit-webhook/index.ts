// supabase/functions/didit-webhook/index.ts
// @ts-nocheck
// deno-lint-ignore-file

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-signature",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

async function hmacSha256Hex(secret: string, raw: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }

  try {
    const webhookSecret = Deno.env.get("DIDIT_WEBHOOK_SECRET");
    const supaUrl = Deno.env.get("PROJECT_URL");
    const serviceRole = Deno.env.get("SERVICE_ROLE_KEY");

    if (!webhookSecret || !supaUrl || !serviceRole) {
      return new Response(JSON.stringify({
        ok: false,
        error: "Missing env: DIDIT_WEBHOOK_SECRET / PROJECT_URL / SERVICE_ROLE_KEY",
      }), { headers: cors, status: 200 });
    }

    const raw = await req.text();
    const provided = req.headers.get("x-signature") || req.headers.get("X-Signature") || "";

    // Verify signature (hex HMAC SHA256 of raw body)
    const expected = await hmacSha256Hex(webhookSecret, raw);
    if (!provided || provided.toLowerCase() !== expected.toLowerCase()) {
      return new Response(JSON.stringify({ ok: false, error: "Invalid signature" }), {
        headers: cors, status: 200,
      });
    }

    const payload = JSON.parse(raw);

    // Try to extract the vendor_data / reference id we sent
    const ref =
      payload?.vendor_data ??
      payload?.metadata?.vendor_data ??
      payload?.session?.vendor_data ??
      payload?.data?.vendor_data ??
      null;

    // Determine success (Didit payloads vary; accept common variants)
    const status =
      payload?.status ??
      payload?.data?.status ??
      payload?.verification_status ??
      payload?.result ??
      "";

    const succeeded =
      typeof status === "string" &&
      ["completed", "approved", "success", "verified"].includes(status.toLowerCase());

    if (!ref || !succeeded) {
      return new Response(
        JSON.stringify({ ok: false, error: "Not a verified event or missing vendor_data", payload }),
        { headers: cors, status: 200 },
      );
    }

    const admin = createClient(supaUrl, serviceRole, { auth: { persistSession: false } });

    const { error } = await admin
      .from("profiles")
      .update({ kyc_status: "verified" })
      .eq("id", String(ref))
      .select()
      .single();

    if (error) {
      return new Response(JSON.stringify({ ok: false, error: error.message }), {
        headers: cors, status: 200,
      });
    }

    return new Response(JSON.stringify({ ok: true }), { headers: cors, status: 200 });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e?.message ?? e) }), {
      headers: cors, status: 200,
    });
  }
});
