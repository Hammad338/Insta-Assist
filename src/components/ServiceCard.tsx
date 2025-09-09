// src/components/ServiceCard.tsx
import React from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import type { Category } from "../constants/categories";
import { useI18n } from "../i18n/LangProvider";

type Props = {
  cat: Category;
  onPress: () => void;
};

export default function ServiceCard({ cat, onPress }: Props) {
  const { t } = useI18n();

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}>
      <View style={styles.inner}>
        <Text style={styles.title}>{t(cat.i18nKey)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  inner: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 16, fontWeight: "700", color: "#111827" },
});
