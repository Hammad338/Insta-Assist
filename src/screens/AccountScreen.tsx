// src/screens/AccountScreen.tsx
import React from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import * as WebBrowser from "expo-web-browser";

import PrimaryButton from "../components/PrimaryButton";
import { useI18n } from "../i18n/LangProvider";
import { supabase } from "../lib/supabase";
import { startDiditSession } from "../lib/didit";

// If you keep a theme file, you can swap these for theme spacings/colors
const GAP = 12;

export default function AccountScreen() {
  const { t } = useI18n();

  const sendReset = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) {
      Alert.alert("Error", "No email on the current user.");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(user.email);
    if (error) Alert.alert("Error", error.message);
    else Alert.alert(t("ok") ?? "OK", "Password reset email sent.");
  };

  const startKyc = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.id) {
      Alert.alert("Error", "No signed-in user.");
      return;
    }

    // Start the Didit session via your Edge Function helper
    const res = await startDiditSession(user.id);

    // Robust union type narrowing so TS is happy
    if (!res.ok) {
      const msg =
        typeof res === "object" && res !== null && "error" in res
          ? String((res as any).error)
          : "Could not start verification";
      Alert.alert("Verification error", msg);
      return;
    }

    // Open the hosted Didit flow
    await WebBrowser.openBrowserAsync(res.url);

    // Optional: after returning, refresh the KYC status in your profile
    await supabase.from("profiles").select("kyc_status").eq("id", user.id).single();
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>{t("account") ?? "Account"}</Text>

      <PrimaryButton
        title="Start verification"
        onPress={startKyc}
        style={{ marginTop: GAP }}
      />

      <PrimaryButton
        title="Reset password"
        variant="light"
        onPress={sendReset}
        style={{ marginTop: GAP }}
      />

      <PrimaryButton
        title={t("logout") ?? "Sign out"}
        variant="light"
        onPress={signOut}
        style={{ marginTop: GAP }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f3f4f6",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 8,
  },
});
