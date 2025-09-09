// src/components/HeaderLanguageToggle.tsx
import React from "react";
import { View, Pressable, Text, StyleSheet } from "react-native";
import { useI18n } from "../i18n/LangProvider";

export default function HeaderLanguageToggle() {
  const { lang, setLang } = useI18n();

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => setLang("en")}
        style={[styles.badge, lang === "en" && styles.active]}
        hitSlop={8}
      >
        <Text style={styles.text}>🇬🇧 EN</Text>
      </Pressable>

      <Pressable
        onPress={() => setLang("de")}
        style={[styles.badge, lang === "de" && styles.active]}
        hitSlop={8}
      >
        <Text style={styles.text}>🇩🇪 DE</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, paddingRight: 4 },
  badge: {
    backgroundColor: "#eef2f7",
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  active: { backgroundColor: "#d1fae5" },
  text: { fontSize: 12, fontWeight: "600", color: "#111827" },
});
