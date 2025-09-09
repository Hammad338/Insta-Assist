import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import TextInputField from "../components/TextInputField";
import PrimaryButton from "../components/PrimaryButton";
import DateTimeField from "../components/DateTimeField";
import { supabase } from "../lib/supabase";
import { useI18n } from "../i18n/LangProvider";

type RouteParams = { category?: string };

export default function UserFormScreen({ route, navigation }: any) {
  const { t, dict, lang } = useI18n();
  const params: RouteParams = route?.params ?? {};

  const [name, setName] = useState("");
  const [serviceKey, setServiceKey] = useState<string>("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [whenISO, setWhenISO] = useState<string>("");

  // Convert incoming label -> key once
  const initDone = useRef(false);
  useEffect(() => {
    if (initDone.current) return;
    initDone.current = true;
    const incoming = params.category ?? "";
    if (!incoming) return;
    const found = Object.entries(dict.categories).find(([, v]) => v === incoming)?.[0] ?? incoming;
    setServiceKey(found);
  }, [params.category, dict.categories]);

  const serviceLabel = useMemo(() => {
    if (!serviceKey) return "";
    const v = (dict.categories as any)[serviceKey];
    return typeof v === "string" ? v : serviceKey;
  }, [serviceKey, dict, lang]);

  const onSubmit = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("requests").insert({
      user_id: user.id,
      name,
      service: serviceLabel,
      address,
      phone,
      when: whenISO,
    });

    if (error) Alert.alert("Error", error.message);
    else {
      Alert.alert(t("ok"), t("submit"));
      navigation.navigate("Dashboard");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.wrapper}>
      <Text style={styles.brand}>InstaAssist</Text>

      <View style={styles.card}>
        <TextInputField label={t("name")} value={name} onChangeText={setName} />
        <TextInputField label={t("whatAssistanceAsking")} value={serviceLabel} onChangeText={(v) => setServiceKey(v)} />
        <TextInputField label={t("address")} value={address} onChangeText={setAddress} />
        <DateTimeField label={t("desiredDateTime")} valueISO={whenISO} onChangeISO={setWhenISO} placeholder={t("pickDateTime")} />
        <TextInputField label={t("phoneNumber")} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

        <PrimaryButton title={t("submit")} onPress={onSubmit} style={{ marginTop: 16 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrapper: { padding: 16, paddingBottom: 32 },
  brand: { color: "#10b981", fontSize: 28, fontWeight: "800", marginBottom: 12, textAlign: "center" },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 12 },
});
