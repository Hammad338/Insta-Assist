// src/lib/didit.ts
import { supabase } from "../lib/supabase";

type StartRes =
  | { ok: true; url: string }
  | { ok: false; error: string };

export async function startDiditSession(referenceId: string): Promise<StartRes> {
  // We hit our edge function; it talks to Didit with the secret API key
  const { data, error } = await supabase.functions.invoke("didit-create-session", {
    body: { referenceId },
  });

  if (error) {
    return { ok: false, error: error.message ?? "Edge function failed" };
  }
  if (!data?.url) {
    return { ok: false, error: "No URL returned from Didit" };
  }
  return { ok: true, url: data.url as string };
}
