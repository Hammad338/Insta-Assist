// src/screens/HelperFormScreen.tsx
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Alert,
  AppState,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import TextInputField from "../components/TextInputField";
import PrimaryButton from "../components/PrimaryButton";
import Checkbox from "../components/Checkbox";
import DateTimeField from "../components/DateTimeField";
import DiditVerifyCard from "../components/DiditVerifyCard";

import { supabase } from "../lib/supabase";
import { useI18n } from "../i18n/LangProvider";
import { CATEGORIES } from "../constants/categories";

type RouteParams = { categoryId?: string };

export default function HelperFormScreen({
  route,
  navigation,
}: {
  route?: { params?: RouteParams };
  navigation?: any;
}) {
  const { t } = useI18n();
  const params = route?.params ?? {};

  // Form state
  const [name, setName] = useState("");
  const [serviceLabel, setServiceLabel] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [whenISO, setWhenISO] = useState("");
  const [ack, setAck] = useState(false);

  // Auth / KYC state
  const [userId, setUserId] = useState<string>("");
  const [kyc, setKyc] = useState<"unverified" | "verified" | "pending">(
    "unverified"
  );
  const [loadingKyc, setLoadingKyc] = useState(false);

  // Get current user (for referenceId + offers.user_id)
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? ""));
  }, []);

  // Prefill service from categoryId once (no title/label access)
const initOnce = useRef(false);
useEffect(() => {
  if (initOnce.current) return;
  initOnce.current = true;

  const raw = params.categoryId ?? "";
  if (!raw) return;

  const cat = CATEGORIES.find((c: any) => String(c.id) === String(raw));
  const label = cat ? (t(cat.i18nKey) ?? cat.i18nKey) : String(raw);

  setServiceLabel(String(label));
}, [params.categoryId, t]);


  // --- KYC: read profiles.kyc_status ---
  const fetchKycStatus = useCallback(async () => {
    if (!userId) return false;
    const { data, error } = await supabase
      .from("profiles")
      .select("kyc_status")
      .eq("user_id", userId)
      .single();

    if (!error && data) {
      const v = String(data.kyc_status ?? "").toLowerCase();
      const ok =
        v === "verified" || v === "approved" || v === "complete" || v === "true";
      return ok;
    }
    return false;
  }, [userId]);

  const refreshKyc = useCallback(async (retryCount = 0) => {
    if (!userId) return;
    setLoadingKyc(true);
    const ok = await fetchKycStatus();
    if (ok) {
      setKyc("verified");
      setLoadingKyc(false);
      return;
    }

    // If not verified and retries left, wait and retry
    if (retryCount < 5) {
      setTimeout(() => refreshKyc(retryCount + 1), 1000);
    } else {
      setKyc("unverified");
      setLoadingKyc(false);
    }
  }, [userId, fetchKycStatus]);

  const simpleRefreshKyc = useCallback(() => {
    refreshKyc();
  }, [refreshKyc]);

  // Refresh on screen focus
  useFocusEffect(
    useCallback(() => {
      refreshKyc();
    }, [refreshKyc])
  );

  // Refresh when the app returns to foreground (e.g., after Didit web flow)
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") refreshKyc();
    });
    return () => sub.remove();
  }, [refreshKyc]);

  // Submit enabled logic
  const canSubmit = useMemo(() => {
    return (
      !!ack &&
      !!name.trim() &&
      !!serviceLabel.trim() &&
      !!phone.trim() &&
      !!whenISO
    );
  }, [ack, name, serviceLabel, phone, whenISO]);

  // Submit handler
  const onSubmit = useCallback(async () => {
    Alert.alert("Debug", `canSubmit: ${canSubmit}, name: ${name}, service: ${serviceLabel}, phone: ${phone}, when: ${whenISO}, ack: ${ack}`);
    if (!canSubmit) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    Alert.alert("Debug", `User: ${user ? user.id : 'null'}`);
    if (!user) {
      Alert.alert("Error", "Not authenticated.");
      return;
    }

    const { error } = await supabase.from("offers").insert({
      user_id: user.id,
      name,
      service: serviceLabel,
      address,
      phone,
      when: whenISO, // ISO string
    });

    if (error) {
      Alert.alert("Error", `Insert error: ${error.message}`);
    } else {
      Alert.alert(t("confirm"), t("postOffer"));
      navigation?.navigate?.("Dashboard");
    }
  }, [canSubmit, name, serviceLabel, address, phone, whenISO, navigation, t, ack]);

  // Debug: show canSubmit value
  useEffect(() => {
    Alert.alert("Debug canSubmit", `canSubmit: ${canSubmit}, ack: ${ack}, name: ${name.trim()}, service: ${serviceLabel.trim()}, phone: ${phone.trim()}, when: ${whenISO}`);
  }, [canSubmit, ack, name, serviceLabel, phone, whenISO]);

  return (
    <ScrollView contentContainerStyle={styles.wrapper}>
      <Text style={styles.brand}>InstaAssist</Text>

      {/* KYC status row */}
      <View style={styles.kycRow}>
        <Text style={styles.kycLabel}>{t("kycStatus") ?? "KYC status"}</Text>
        <View
          style={[
            styles.badge,
            kyc === "verified"
              ? styles.badgeOk
              : kyc === "pending"
              ? styles.badgeMuted
              : styles.badgeWarn,
          ]}
        >
          <Text style={styles.badgeText}>
            {loadingKyc
              ? (t("loading") ?? "Loading…")
              : kyc === "verified"
              ? (t("verified") ?? "Verified")
              : (t("unverified") ?? "Unverified")}
          </Text>
        </View>

        {/* Optional manual refresh button */}
        <Text onPress={simpleRefreshKyc} style={styles.refreshText}>
          {t("refresh") ?? "Refresh"}
        </Text>
      </View>

      <View style={styles.card}>
        <TextInputField label={t("name")} value={name} onChangeText={setName} />

        <TextInputField
          label={t("whatServiceOffering")}
          value={serviceLabel}
          onChangeText={setServiceLabel}
        />

        <TextInputField
          label={t("address")}
          value={address}
          onChangeText={setAddress}
        />

        <TextInputField
          label={t("phoneNumber")}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        {/* Didit verification card */}
        {!!userId && (
          <DiditVerifyCard referenceId={userId} onVerified={refreshKyc} />
        )}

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

        <PrimaryButton
          title={t("submit")}
          onPress={() => Alert.alert("Submit pressed")}
          disabled={false}
          style={{ marginTop: 16 }}
        />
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
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 12 },

  kycRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  kycLabel: { fontSize: 14, color: "#111827", fontWeight: "600" },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { color: "#fff", fontWeight: "600" },
  badgeOk: { backgroundColor: "#10b981" },
  badgeWarn: { backgroundColor: "#ef4444" },
  badgeMuted: { backgroundColor: "#9ca3af" },
  refreshText: {
    marginLeft: "auto",
    color: "#2563eb",
    fontWeight: "600",
  },
});
