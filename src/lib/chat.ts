// src/lib/chat.ts
import { supabase } from "../lib/supabase";

export function watchMessages(matchId: string, onMsg: (m: any) => void) {
  return supabase
    .channel(`messages:${matchId}`)
    .on("postgres_changes", {
      event: "INSERT",
      schema: "public",
      table: "messages",
      filter: `match_id=eq.${matchId}`,
    }, payload => onMsg(payload.new))
    .subscribe();
}

export async function sendMessage(matchId: string, body: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");
  const { error } = await supabase.from("messages").insert({
    match_id: matchId,
    sender_id: user.id,
    body,
  });
  if (error) throw error;
}
