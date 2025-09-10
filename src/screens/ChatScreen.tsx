// src/screens/ChatScreen.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from "react-native";
import { sendMessage, watchMessages } from "../lib/chat";
import TextInputField from "../components/TextInputField";
import PrimaryButton from "../components/PrimaryButton";
import { theme } from "../theme";
import { supabase } from "../lib/supabase";

export default function ChatScreen({ route }: any) {
  const matchId: string | undefined = route?.params?.matchId;
  const [messages, setMessages] = useState<any[]>([]);
  const [draft, setDraft] = useState("");

  const subRef = useRef<ReturnType<typeof watchMessages> | null>(null);

  useEffect(() => {
    if (!matchId) {
      Alert.alert("Error", "Missing chat match id.");
      return;
    }

    // Load current history
    supabase.from("messages")
      .select("*")
      .eq("match_id", matchId)
      .order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (error) Alert.alert("Error", error.message);
        else setMessages(data ?? []);
      });

    // Realtime
    subRef.current = watchMessages(matchId, (m) => setMessages((prev) => [...prev, m]));
    return () => { subRef.current?.unsubscribe(); };
  }, [matchId]);

  const kb = useMemo(() => (Platform.OS === "ios" ? "padding" : undefined), []);

  const onSend = async () => {
    const body = draft.trim();
    if (!body) return;
    try {
      await sendMessage(matchId!, body);
      setDraft("");
    } catch (e: any) {
      Alert.alert("Error", e.message);
    }
  };

  return (
    <KeyboardAvoidingView
  style={{ flex: 1 }}
  behavior={Platform.OS === 'ios' ? ('padding' as const) : undefined}
>
      <FlatList
        data={messages}
        keyExtractor={(m) => String(m.id)}
        contentContainerStyle={{ padding: 16, gap: 8, backgroundColor: "#f3f4f6" }}
        renderItem={({ item }) => (
          <View style={styles.bubbleWrap}>
            <View style={styles.bubble}>
              <Text style={styles.time}>{new Date(item.created_at).toLocaleString()}</Text>
              <Text style={styles.body}>{item.body}</Text>
            </View>
          </View>
        )}
      />

      <View style={styles.composer}>
        <View style={{ flex: 1 }}>
          <TextInputField
            label=""
            placeholder="Type a message…"
            value={draft}
            onChangeText={setDraft}
          />
        </View>
        <PrimaryButton title="Send" onPress={onSend} disabled={!draft.trim()} style={{ marginLeft: 8 }} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  bubbleWrap: { alignSelf: "stretch" },
  bubble: { backgroundColor: "#ffffff", borderRadius: 12, padding: 10 },
  time: { fontSize: 12, color: "#6b7280", marginBottom: 2 },
  body: { fontSize: 16, color: "#111827" },
  composer: {
    flexDirection: "row",
    padding: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#e5e7eb",
    backgroundColor: "#fff",
  },
});
