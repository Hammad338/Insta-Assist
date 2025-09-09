// src/screens/AccountScreen.tsx
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import * as WebBrowser from "expo-web-browser";

import { supabase } from "../lib/supabase";
import { useI18n } from "../i18n/LangProvider";
import TextInputField from "../components/TextInputField";
import PrimaryButton from "../components/PrimaryButton";
import { startDiditSession } from "../lib/didit";

type ProfileRow = {
  id: string;
  full_name: string | null;
  phone: string | null;
  email?: string | null;
};

export default function AccountScreen() {
  const { t } = useI18n();

  const [loading, setLoading] = useState(false);
  const [p, setP] = useState<ProfileRow>({
    id: "",
    full_name: "",
    phone: "",
    email: "",
  });

  // Load current user + profile
  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data: { user }, error: uerr } = await supabase.auth.getUser();
      if (uerr || !user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, phone")
        .eq("id", user.id)
        .single();

      setP({
        id: user.id,
        full_name: data?.full_name ?? "",
        phone: data?.phone ?? "",
        email: user.email ?? "",
      });

      if (error) console.warn(error);
      setLoading(false);
    })();
  }, []);

  const onSave = async () => {
    setLoading(true);
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: p.id, full_name: p.full_name, phone: p.phone });

    setLoading(false);
    if (error) Alert.alert("Error", error.message);
    else Alert.alert(t("ok"), t("changesSaved"));
  };

  const sendReset = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) return;
    const { error } = await supabase.auth.resetPasswordForEmail(user.email);
    if (error) Alert.alert("Error", error.message);
    else Alert.alert(t("ok"), t("passwordResetEmailSent"));
  };

  // Launch Didit KYC flow in the browser
  const startKyc = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.id) {
      Alert.alert("Error", "No signed-in user.");
      return;
    }
    try {
      const result = await startDiditSession(user.id);
      
      if (!result.ok) {
        throw new Error(result.error);
      }
      
      // The startDiditSession function already opens the browser
      // No need to manually open it here
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? String(e));
    }
  };

  const deleteAccount = async () => {
    Alert.alert(t("dangerZone"), t("deleteAccountDesc"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("confirmDelete"),
        style: "destructive",
        onPress: async () => {
          try {
            const {
              data: { session },
            } = await supabase.auth.getSession();
            const token = session?.access_token ?? "";
  
            // Call your deployed edge function (delete-user)
            const { data, error } = await supabase.functions.invoke("delete-user", {
              method: "POST",
              headers: { Authorization: `Bearer ${token}` }, // optional; invoke usually sends the JWT automatically
              body: {}, // if your function expects a body
            });
  
            if (error) {
              Alert.alert("Error", error.message ?? JSON.stringify(error));
            } else {
              await supabase.auth.signOut();
            }
          } catch (e: any) {
            Alert.alert("Error", e?.message ?? String(e));
          }
        },
      },
    ]);
  };
  

  return (
    <ScrollView contentContainerStyle={styles.wrapper}>
      <Text style={styles.brand}>{t("account")}</Text>

      <View style={styles.card}>
        <TextInputField
          label={t("fullName")}
          value={p.full_name ?? ""}
          onChangeText={(v) => setP({ ...p, full_name: v })}
        />
        <TextInputField label={t("email")} value={p.email ?? ""} editable={false} />
        <TextInputField
          label={t("phoneNumber")}
          value={p.phone ?? ""}
          onChangeText={(v) => setP({ ...p, phone: v })}
        />

        <PrimaryButton
          title={loading ? "…" : t("saveChanges")}
          onPress={onSave}
          style={{ marginTop: 12 }}
        />

        <PrimaryButton
          title="Verify identity"
          onPress={startKyc}
          variant="light"
          style={{ marginTop: 12 }}
        />

        <PrimaryButton
          title={t("sendPasswordReset")}
          onPress={sendReset}
          variant="light"
          style={{ marginTop: 12 }}
        />
      </View>

      <View style={[styles.card, styles.danger]}>
        <Text style={styles.dangerTitle}>{t("dangerZone")}</Text>
        <PrimaryButton title={t("deleteAccount")} variant="dark" onPress={deleteAccount} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrapper: { padding: 16, paddingBottom: 32 },
  brand: {
    color: "#10b981",
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 12,
    textAlign: "center",
  },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 12, marginBottom: 16 },
  danger: { borderWidth: 1, borderColor: "#ef4444" },
  dangerTitle: { fontWeight: "700", color: "#b91c1c", marginBottom: 8, textAlign: "center" },
});
