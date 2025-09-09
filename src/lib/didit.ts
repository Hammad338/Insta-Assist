// src/lib/didit.ts
import * as WebBrowser from "expo-web-browser";
import { supabase } from "../lib/supabase";

const WORKFLOW_ID = "098ec25e-f1f2-4d3f-ae7f-c6bf9c2564a6"; // <-- your workflow id

export async function startDiditSession(referenceId: string) {
  try {
    const { data, error } = await supabase.functions.invoke(
      "didit-create-session",
      { body: { referenceId, workflow_id: WORKFLOW_ID } }
    );

    if (error) {
      // Try to extract the function response body (supabase-js wraps it)
      let details = "";
      const anyErr = error as any;
      if (anyErr?.context?.response) {
        try { details = await anyErr.context.response.text(); } catch {}
      }
      console.error("Edge function error:", error, details);
      return { ok: false as const, error: details || error.message || "Edge function failed" };
    }

    const url =
      data?.url || data?.link || data?.session_url || data?.session?.url;

    if (!url) {
      return { ok: false as const, error: "No Didit session URL returned." };
    }

    await WebBrowser.openBrowserAsync(url);
    return { ok: true as const };
  } catch (e: any) {
    console.error("invoke failed:", e);
    return { ok: false as const, error: e?.message ?? String(e) };
  }
}
