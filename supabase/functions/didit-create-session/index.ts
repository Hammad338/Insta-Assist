// supabase/functions/didit-create-session/index.ts
// @ts-nocheck
// deno-lint-ignore-file

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }

  try {
    const apiKey = Deno.env.get("DIDIT_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ ok: false, error: "DIDIT_API_KEY is not set" }), {
        headers: cors,
        status: 200,
      });
    }

    const { referenceId } = await req.json().catch(() => ({}));
    if (!referenceId) {
      return new Response(
        JSON.stringify({ ok: false, error: "referenceId is required" }),
        { headers: cors, status: 200 },
      );
    }

    const workflow_id = Deno.env.get("DIDIT_WORKFLOW_ID");
    if (!workflow_id) {
      return new Response(JSON.stringify({ ok: false, error: "DIDIT_WORKFLOW_ID is not set" }), {
        headers: cors,
        status: 200,
      });
    }

    // Build Didit session payload
    const payload = {
      workflow_id,
      vendor_data: String(referenceId),
      callback: `${Deno.env.get("PROJECT_URL")}/functions/v1/didit-webhook`,
    };

    const r = await fetch("https://verification.didit.me/v2/session", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    const body = await r.json().catch(() => ({}));

    if (!r.ok) {
      // Normalize Didit errors into ok:false, still 200 to avoid client exceptions
      return new Response(
        JSON.stringify({
          ok: false,
          error: body?.message || body?.detail || `Didit error (${r.status})`,
          didit: body,
        }),
        { headers: cors, status: 200 },
      );
    }

    // Expected fields from Didit
    const url = body?.url;
    const session_id = body?.session_id;
    const session_token = body?.session_token;

    if (!url) {
      return new Response(
        JSON.stringify({ ok: false, error: "Didit response missing url", didit: body }),
        { headers: cors, status: 200 },
      );
    }

    return new Response(
      JSON.stringify({ ok: true, url, session_id, session_token, workflow_id, referenceId }),
      { headers: cors, status: 200 },
    );
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e?.message ?? e) }), {
      headers: cors,
      status: 200,
    });
  }
});
