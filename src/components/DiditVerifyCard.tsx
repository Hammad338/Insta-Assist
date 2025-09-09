// src/components/DiditVerifyCard.tsx
import React, { useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import * as WebBrowser from "expo-web-browser";
import PrimaryButton from "./PrimaryButton";
import { startDiditSession } from "../lib/didit";

type Props = {
  referenceId: string;      // who/what you’re verifying (user id is perfect)
  onVerified?: () => void;  // optional callback after returning from Didit
};

export default function DiditVerifyCard({ referenceId, onVerified }: Props) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [started, setStarted] = useState(false);

  const go = async () => {
    setLoading(true);
    setErr(null);
    try {
      const result = await startDiditSession(referenceId);

      if (!result.ok) {
        throw new Error(result.error);
      }

      setStarted(true);
      // The startDiditSession function already opens the browser
      // and handles the URL extraction, so we just need to call the callback
      onVerified?.();
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ backgroundColor: "#fff", padding: 16, borderRadius: 16, gap: 8, marginBottom: 16 }}>
      <Text style={{ fontWeight: "700", fontSize: 16 }}>Identity verification</Text>
      <Text style={{ color: "#374151" }}>
        We use Didit to verify helpers. You’ll complete a secure flow and return to the app.
      </Text>

      {err ? <Text style={{ color: "#b91c1c" }}>{err}</Text> : null}

      <PrimaryButton
        title={loading ? "Opening…" : started ? "Reopen verification" : "Start verification"}
        onPress={go}
      />
    </View>
  );
}
