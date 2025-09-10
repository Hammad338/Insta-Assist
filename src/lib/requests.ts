// src/lib/requests.ts
import { supabase } from "./supabase";

export type IncomingRequest = {
  id: string;
  service: string | null;
  details: string | null;
  when: string | null;
  status: string | null;
};

/** List incoming requests for the current user (adjust RLS/columns as needed). */
export async function loadIncomingRequests(): Promise<IncomingRequest[]> {
  const { data, error } = await supabase
    .from("requests")
    .select("id, service, details, when, status")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as IncomingRequest[];
}

/** Accept request via RPC; falls back to a direct update if RPC isn’t present. */
export async function acceptRequest(requestId: string): Promise<void> {
  const { error } = await supabase.rpc("accept_request", { p_request: requestId });

  if (error && !/function .* accept_request/i.test(error.message)) throw error;

  // Fallback: direct status update (only if you didn’t create the RPC).
  if (error) {
    const { error: upErr } = await supabase
      .from("requests")
      .update({ status: "accepted" })
      .eq("id", requestId);
    if (upErr) throw upErr;
  }
}

/** Decline request via RPC; falls back to a direct update if RPC isn’t present. */
export async function declineRequest(requestId: string): Promise<void> {
  const { error } = await supabase.rpc("decline_request", { p_request: requestId });

  if (error && !/function .* decline_request/i.test(error.message)) throw error;

  // Fallback: direct status update (only if you didn’t create the RPC).
  if (error) {
    const { error: upErr } = await supabase
      .from("requests")
      .update({ status: "declined" })
      .eq("id", requestId);
    if (upErr) throw upErr;
  }
}

/**
 * Get the active match id (if any) created for a given request.
 * Returns null if a match hasn’t been created yet.
 */
export async function matchIdFromRequest(requestId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("matches")
    .select("id")
    .eq("request_id", requestId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data?.id ?? null;
}
