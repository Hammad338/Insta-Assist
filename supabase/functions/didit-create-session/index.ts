// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

function cors(extra: HeadersInit = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, content-type, x-client-info, apikey",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
    ...extra,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors() });
  }

  try {
    const apiKey = Deno.env.get("DIDIT_API_KEY") ?? "";
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Server missing DIDIT_API_KEY" }), {
        status: 500, headers: cors(),
      });
    }

    const body = await req.json().catch(() => ({} as any));
    const referenceId: string = body?.referenceId ?? "";
    const workflowId: string = body?.workflow_id ?? body?.workflowId ?? "";

    if (!referenceId) {
      return new Response(JSON.stringify({ error: "referenceId is required" }), {
        status: 400, headers: cors(),
      });
    }
    if (!workflowId) {
      return new Response(JSON.stringify({ error: "workflow_id is required" }), {
        status: 400, headers: cors(),
      });
    }

    const diditResp = await fetch("https://verification.didit.me/v2/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "accept": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        workflow_id: workflowId,
        vendor_data: referenceId,
      }),
    });

    const payload = await diditResp.json().catch(() => null);

    if (!diditResp.ok) {
      // Bubble up Didit’s real error so you see WHY
      return new Response(
        JSON.stringify({ error: "Didit error", status: diditResp.status, payload }),
        { status: 502, headers: cors() },
      );
    }

    return new Response(JSON.stringify(payload), { status: 200, headers: cors() });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: cors(),
    });
  }
});
