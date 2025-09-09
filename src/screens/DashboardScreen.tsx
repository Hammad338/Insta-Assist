import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { supabase } from "../lib/supabase";
import { useI18n } from "../i18n/LangProvider";
import { theme } from "../theme";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = NativeStackScreenProps<RootStackParamList, "Dashboard">;

const ActionCard = ({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) => (
  <Pressable onPress={onPress} style={{ flex: 1 }}>
    <Card style={styles.actionCard}>
      {icon}
      <Text style={styles.actionLabel}>{label}</Text>
    </Card>
  </Pressable>
);

export default function DashboardScreen({ navigation }: Props) {
  const { t } = useI18n();

  const signOut = async () => {
    await supabase.auth.signOut();
    navigation.reset({ index: 0, routes: [{ name: "Welcome" as never }] });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.brand}>{t("appName")}</Text>
      </View>

      <View style={styles.grid}>
        <ActionCard
          icon={<MaterialCommunityIcons name="hand-heart" size={28} color="#065f46" />}
          label={t("willingToAssist")}
          onPress={() => navigation.navigate("ServiceHelper")}
        />
        <ActionCard
          icon={<MaterialCommunityIcons name="account-search" size={28} color="#1f2937" />}
          label={t("seekingAssistance")}
          onPress={() => navigation.navigate("ServiceUser")}
        />
      </View>

      <View style={styles.grid}>
        <ActionCard
          icon={<MaterialCommunityIcons name="format-list-bulleted" size={28} color="#1f2937" />}
          label={t("myRequests")}
          onPress={() => navigation.navigate("MyRequests")}
        />
        <ActionCard
          icon={<MaterialCommunityIcons name="account-wrench" size={28} color="#1f2937" />}
          label={t("myOffers")}
          onPress={() => navigation.navigate("MyOffers")}
        />
      </View>

      <PrimaryButton
        title={t("account")}
        variant="light"
        onPress={() => navigation.navigate("Account")}
        style={{ width: "90%", alignSelf: "center", marginTop: theme.space.md, marginBottom: theme.space.sm }}
      />

      <PrimaryButton
        title={t("logout")}
        variant="dark"
        onPress={signOut}
        style={{ width: 160, alignSelf: "center" }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.bg },
  header: { paddingHorizontal: theme.space.lg, paddingTop: theme.space.lg, paddingBottom: theme.space.sm },
  brand: { color: theme.colors.brand, fontSize: 32, fontWeight: "900" },
  grid: { flexDirection: "row", gap: theme.space.md, paddingHorizontal: theme.space.lg, marginBottom: theme.space.md },
  actionCard: { alignItems: "center", justifyContent: "center", gap: 10, height: 120 },
  actionLabel: { textAlign: "center", fontWeight: "800", color: theme.colors.text },
});
