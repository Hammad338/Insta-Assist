// deno-lint-ignore-file no-explicit-any
// @ts-nocheck

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRole = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, serviceRole);

    // Expect "Authorization: Bearer <user access token>"
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const {
      data: { user },
      error: userErr,
    } = await admin.auth.getUser(token);

    if (userErr || !user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 });
    }

    const uid = user.id;

    // delete related rows (adjust table names if yours differ)
    await admin.from("requests").delete().eq("user_id", uid);
    await admin.from("offers").delete().eq("user_id", uid);
    await admin.from("profiles").delete().eq("id", uid);

    // remove ID images in 'ids' bucket under folder uid/
    try {
      const storage = admin.storage.from("ids");
      const list = await storage.list(uid);
      if (!list.error && list.data?.length) {
        await storage.remove(list.data.map((f) => `${uid}/${f.name}`));
      }
    } catch (_) {
      // ignore storage errors
    }

    // finally remove auth user
    const { error: delErr } = await admin.auth.admin.deleteUser(uid);
    if (delErr) {
      return new Response(JSON.stringify({ error: delErr.message }), { status: 400 });
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});
