import React from "react";
import { Pressable, Text, StyleSheet, ActivityIndicator, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "../theme";

type Props = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "dark" | "light";
  style?: ViewStyle;
  disabled?: boolean;
  loading?: boolean;
};

export default function PrimaryButton({ title, onPress, variant = "primary", style, disabled, loading }: Props) {
  const isDisabled = disabled || loading;

  if (variant === "primary") {
    return (
      <Pressable onPress={onPress} disabled={isDisabled} style={[style, isDisabled && { opacity: 0.6 }]}>
        <LinearGradient
          colors={[theme.colors.brand, theme.colors.brandDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.btn}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>{title}</Text>}
        </LinearGradient>
      </Pressable>
    );
  }

  if (variant === "dark") {
    return (
      <Pressable onPress={onPress} disabled={isDisabled} style={[styles.btn, styles.darkBtn, style, isDisabled && { opacity: 0.6 }]}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.darkText}>{title}</Text>}
      </Pressable>
    );
  }

  // light
  return (
    <Pressable onPress={onPress} disabled={isDisabled} style={[styles.btn, styles.lightBtn, style, isDisabled && { opacity: 0.6 }]}>
      {loading ? <ActivityIndicator color={theme.colors.text} /> : <Text style={styles.lightText}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    ...theme.shadow.card,
  },
  primaryText: { color: "#fff", fontWeight: "800", letterSpacing: 0.3 },
  darkBtn: { backgroundColor: theme.colors.text },
  darkText: { color: "#fff", fontWeight: "800", letterSpacing: 0.3 },
  lightBtn: { backgroundColor: theme.colors.white, borderWidth: 1, borderColor: "#e5e7eb" },
  lightText: { color: theme.colors.text, fontWeight: "800", letterSpacing: 0.3 },
});
