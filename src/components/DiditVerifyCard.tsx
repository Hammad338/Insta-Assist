// src/components/DiditVerifyCard.tsx
import React, { useState } from "react";
import { View, Text, ActivityIndicator, Alert } from "react-native";
import * as WebBrowser from "expo-web-browser";
import PrimaryButton from "./PrimaryButton";
import { startDiditSession } from "../lib/didit";

type Props = {
  referenceId: string;
  onVerified?: () => void;
};

export default function DiditVerifyCard({ referenceId, onVerified }: Props) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [started, setStarted] = useState(false);

  const go = async () => {
    try {
      setLoading(true);
      setErr(null);

      // Start session (function takes only the referenceId)
      const result = await startDiditSession(referenceId);

      // Robust union narrowing: works even if your type def changed
      if (!result.ok) {
        const msg =
          typeof result === "object" && result !== null && "error" in result
            ? String((result as any).error)
            : "Could not start verification";
        throw new Error(msg);
      }

      setStarted(true);

      // Open Didit flow; when you close it, we ask parent to refresh KYC
      await WebBrowser.openBrowserAsync(result.url);
      onVerified?.();
    } catch (e: any) {
      const msg = e?.message ?? String(e);
      setErr(msg);
      Alert.alert("Verification error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ backgroundColor: "#fff", padding: 16, borderRadius: 16, gap: 8, marginBottom: 16 }}>
      <Text style={{ fontWeight: "700", fontSize: 16 }}>Identity verification</Text>
      <Text style={{ color: "#374151" }}>
        We use Didit to verify helpers. Complete a secure flow and return here.
      </Text>

      {err ? <Text style={{ color: "#b91c1c" }}>{err}</Text> : null}

      <PrimaryButton
        title={loading ? "Opening…" : started ? "Reopen verification" : "Start verification"}
        onPress={go}
        disabled={loading}
      />
      {loading ? <ActivityIndicator style={{ marginTop: 8 }} /> : null}
    </View>
  );
}
