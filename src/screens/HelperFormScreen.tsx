import React, { useEffect, useRef, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View, TouchableOpacity } from "react-native";
import TextInputField from "../components/TextInputField";
import PrimaryButton from "../components/PrimaryButton";
import Checkbox from "../components/Checkbox";
import DateTimeField from "../components/DateTimeField";
import { supabase } from "../lib/supabase";
import { useI18n } from "../i18n/LangProvider";
import DiditVerifyCard from "../components/DiditVerifyCard";
import { CATEGORIES } from "../constants/categories";

type RouteParams = { categoryId?: string };

type Category = {
  id: string;
  i18nKey: string; // your data shape
};

export default function HelperFormScreen({
  route,
  navigation,
}: {
  route?: { params?: RouteParams };
  navigation?: any;
}) {
  const { t } = useI18n();
  const params: RouteParams = route?.params ?? {};

  // form
  const [name, setName] = useState("");
  const [serviceLabel, setServiceLabel] = useState<string>("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [whenISO, setWhenISO] = useState<string>("");
  const [ack, setAck] = useState(false);

  // auth / kyc
  const [userId, setUserId] = useState<string>("");
  const [kyc, setKyc] = useState<"unverified" | "verified" | "pending">("unverified");
  const [loadingKyc, setLoadingKyc] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? ""));
  }, []);

  // ---------- Autofill service from categoryId USING i18nKey ----------
  const normalizeCategoryToLabel = (raw: string): string => {
    const items = (CATEGORIES as unknown as Category[]) || [];
    const byId = items.find((c) => String(c.id) === String(raw));
    if (byId) {
      // translate the i18nKey to the display label
      return t(byId.i18nKey);
    }

    // if a label string (already translated) was passed somehow, just keep it
    return raw;
  };

  const init = useRef(false);
  useEffect(() => {
    if (init.current) return;
    init.current = true;
    const raw = (params?.categoryId ?? "").toString().trim();
    if (!raw) return;
    setServiceLabel(normalizeCategoryToLabel(raw));
  }, [params?.categoryId, t]);
  // -------------------------------------------------------------------

  const refreshKyc = async () => {
    if (!userId) return;
    setLoadingKyc(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("kyc_status")
      .eq("user_id", userId)
      .single();
    setLoadingKyc(false);
    if (!error) {
      setKyc(((data?.kyc_status as string) ?? "unverified") as any);
    }
  };

  useEffect(() => {
    if (userId) refreshKyc();
  }, [userId]);

  const onSubmit = async () => {
    if (kyc !== "verified") {
      Alert.alert("Verification required", "Please complete identity verification first.");
      return;
    }
    if (!ack) {
      Alert.alert(t("ok"), t("notThreatAck"));
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      Alert.alert("Error", "Not signed in.");
      return;
    }

    const { error } = await supabase.from("offers").insert({
      user_id: user.id,
      name,
      service: serviceLabel,
      address,
      phone,
      when: whenISO || null,
    });

    if (error) Alert.alert("Error", error.message);
    else {
      Alert.alert(t("confirm"), t("postOffer"));
      navigation?.navigate?.("Dashboard");
    }
  };

  const canSubmit = ack && kyc === "verified";

  return (
    <ScrollView contentContainerStyle={styles.wrapper}>
      <Text style={styles.brand}>InstaAssist</Text>

      {/* KYC status row */}
      <View style={styles.kycRow}>
        <Text style={styles.kycLabel}>KYC status</Text>
        <View style={[styles.badge, kyc === "verified" ? styles.badgeOk : styles.badgeMuted]}>
          <Text style={styles.badgeText}>{kyc === "verified" ? "Verified" : "Unverified"}</Text>
        </View>
        <TouchableOpacity onPress={refreshKyc} disabled={loadingKyc} style={styles.refreshBtn}>
          <Text style={[styles.refreshText, loadingKyc && { opacity: 0.6 }]}>
            {loadingKyc ? "..." : "Refresh"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <TextInputField label={t("name")} value={name} onChangeText={setName} />
        <TextInputField
          label={t("whatServiceOffering")}
          value={serviceLabel}
          onChangeText={setServiceLabel}
        />
        <TextInputField label={t("address")} value={address} onChangeText={setAddress} />
        <TextInputField
          label={t("phoneNumber")}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        {!!userId && <DiditVerifyCard referenceId={userId} onVerified={refreshKyc} />}

        <DateTimeField
          label={t("whenOffering")}
          valueISO={whenISO}
          onChangeISO={setWhenISO}
          placeholder={t("pickDateTime")}
        />

        <Checkbox
          label={t("notThreatAck")}
          value={ack}
          onValueChange={(v: boolean) => setAck(v)}
          containerStyle={{ marginTop: 8 }}
        />

        <PrimaryButton title={t("submit")} onPress={onSubmit} disabled={!canSubmit} style={{ marginTop: 16 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrapper: { padding: 16, paddingBottom: 32 },
  brand: { color: "#10b981", fontSize: 28, fontWeight: "800", marginBottom: 12, textAlign: "center" },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 12 },
  kycRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  kycLabel: { fontSize: 16, fontWeight: "600" },
  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  badgeOk: { backgroundColor: "#10b98122" },
  badgeMuted: { backgroundColor: "#9ca3af33" },
  badgeText: { color: "#111827", fontWeight: "600" },
  refreshBtn: { marginLeft: "auto" },
  refreshText: { color: "#2563eb", fontWeight: "600" },
});
