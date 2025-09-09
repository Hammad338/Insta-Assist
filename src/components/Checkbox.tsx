// src/components/Checkbox.tsx
import React from "react";
import {
  Pressable,
  View,
  Text,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from "react-native";

type Props = {
  label: string;
  value: boolean;
  /** New prop */
  onChange?: (v: boolean) => void;
  /** Backward-compat: older screens may pass this */
  onValueChange?: (v: boolean) => void;
  containerStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
};

const Checkbox: React.FC<Props> = ({
  label,
  value,
  onChange,
  onValueChange,
  containerStyle,
  disabled = false,
}) => {
  const toggle = () => {
    if (disabled) return;
    const next = !value;
    // Call both so either prop works
    onChange?.(next);
    onValueChange?.(next);
  };

  return (
    <Pressable
      onPress={toggle}
      style={({ pressed }) => [
        styles.container,
        containerStyle,
        pressed && !disabled ? styles.pressed : null,
      ]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value, disabled }}
    >
      <View
        style={[
          styles.box,
          value && styles.boxChecked,
          disabled && styles.boxDisabled,
        ]}
      >
        {value ? <Text style={styles.tick}>✓</Text> : null}
      </View>
      <Text style={[styles.label, disabled && styles.labelDisabled]}>
        {label}
      </Text>
    </Pressable>
  );
};

export default Checkbox;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pressed: {
    opacity: 0.9,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#10b981", // teal
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  boxChecked: {
    backgroundColor: "#10b981",
    borderColor: "#10b981",
  },
  boxDisabled: {
    borderColor: "#d1d5db",
    backgroundColor: "#f3f4f6",
  },
  tick: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 16,
  },
  label: {
    fontSize: 16,
    color: "#111827",
  },
  labelDisabled: {
    color: "#9ca3af",
  },
});
