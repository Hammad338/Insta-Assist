import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import PrimaryButton from "../components/PrimaryButton";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { useI18n } from "../i18n/LangProvider";

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">;

export default function WelcomeScreen({ navigation }: Props) {
  const { t } = useI18n();

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>{t("appName")}</Text>

      <Image
        source={require("../../assets/welcome.png")}
        style={styles.illustration}
        resizeMode="contain"
      />

      <PrimaryButton
        title={t("signup")}
        onPress={() => navigation.navigate("Signup")}
        style={{ width: "80%" }}
      />

      <Text style={styles.link} onPress={() => navigation.navigate("Login")}>
        {t("alreadyHaveAccount")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", alignItems: "center", paddingTop: 80 },
  logo: { color: "#14b8a6", fontSize: 36, fontWeight: "800", marginBottom: 24 },
  illustration: { width: "80%", height: 180, marginBottom: 20 },
  link: { marginTop: 12, color: "#111827", fontWeight: "700", letterSpacing: 1 },
});
