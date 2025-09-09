// src/components/DateTimeField.tsx
import React, { useMemo, useState, useEffect } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

type BaseProps = {
  label: string;
  placeholder?: string;
  disabled?: boolean;
  containerStyle?: any;
  inputStyle?: any;
  textStyle?: any;
};

/**
 * We accept both the new names (valueISO / onChangeISO) and
 * legacy names (value / onChange). The component normalizes them.
 */
type Props = BaseProps & {
  // Preferred names
  valueISO?: string;
  onChangeISO?: (iso: string) => void;

  // Back-compat names
  value?: string;
  onChange?: (iso: string) => void;

  // Allow extra props without TS noise
  [key: string]: any;
};

type Step = "date" | "time";

/** Safe ISO from a JS Date (UTC). */
function toISO(d: Date) {
  try {
    return d.toISOString();
  } catch {
    return "";
  }
}

function fromISO(s?: string | null) {
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function formatNice(d?: Date | null) {
  if (!d) return "";
  try {
    // e.g., Aug 18, 2025 • 23:10
    const date = new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(d);
    const time = new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
    return `${date} • ${time}`;
  } catch {
    return d.toLocaleString();
  }
}

export default function DateTimeField(props: Props) {
  const {
    label,
    placeholder = "Pick date & time",
    disabled,
    containerStyle,
    inputStyle,
    textStyle,
  } = props;

  // normalize external value & setter
  const externalISO = props.valueISO ?? props.value ?? "";
  const callChange =
    props.onChangeISO ?? props.onChange ?? ((_: string) => {});

  // Local UI state
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("date");
  const [local, setLocal] = useState<Date>(fromISO(externalISO) ?? new Date());

  // keep local date in sync if external value changes from outside
  useEffect(() => {
    const ext = fromISO(externalISO);
    if (ext) setLocal(ext);
  }, [externalISO]);

  const displayText = useMemo(() => {
    const ext = fromISO(externalISO);
    return ext ? formatNice(ext) : "";
  }, [externalISO]);

  const onOpen = () => {
    if (disabled) return;
    setLocal(fromISO(externalISO) ?? new Date());
    setStep("date");
    setOpen(true);
  };

  const onCancel = () => {
    setOpen(false);
  };

  const onNext = () => setStep("time");

  const onConfirm = () => {
    setOpen(false);
    callChange(toISO(local));
  };

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <Pressable
        onPress={onOpen}
        disabled={disabled}
        style={({ pressed }) => [
          styles.input,
          pressed && !disabled ? styles.pressed : null,
          disabled ? styles.disabled : null,
          inputStyle,
        ]}
      >
        <Text
          numberOfLines={1}
          style={[
            styles.valueText,
            !displayText ? styles.placeholder : null,
            textStyle,
          ]}
        >
          {displayText || placeholder}
        </Text>
      </Pressable>

      <Modal
        visible={open}
        animationType="slide"
        transparent
        onRequestClose={onCancel}
      >
        <Pressable style={styles.backdrop} onPress={onCancel} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Pressable onPress={onCancel} hitSlop={8}>
              <Text style={styles.actionText}>Cancel</Text>
            </Pressable>

            <Text style={styles.sheetTitle}>
              {step === "date" ? "Select Date" : "Select Time"}
            </Text>

            {step === "date" ? (
              <Pressable onPress={onNext} hitSlop={8}>
                <Text style={styles.actionText}>Next</Text>
              </Pressable>
            ) : (
              <Pressable onPress={onConfirm} hitSlop={8}>
                <Text style={styles.actionText}>Confirm</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.pickerBox}>
            <DateTimePicker
              mode={step}
              value={local}
              onChange={(_, d) => {
                if (!d) return;
                // For Android, selecting date/time sometimes auto-closes; keep state robust.
                setLocal(d);
                if (Platform.OS === "android" && step === "date") {
                  // move to time immediately for Android UX
                  setStep("time");
                }
              }}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              minuteInterval={1}
              themeVariant="light"
              // 24h clock on both platforms
              is24Hour
              // @ts-ignore (prop exists on iOS; harmless elsewhere)
              locale={undefined}
              // iOS shows wheels better with some margins provided by container
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  pressed: { opacity: 0.9 },
  disabled: { opacity: 0.5 },
  valueText: { fontSize: 16, color: "#111827" },
  placeholder: { color: "#9ca3af" },

  // modal
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  sheet: {
    backgroundColor: "#fff",
    paddingTop: 8,
    paddingBottom: 16,
    paddingHorizontal: 12,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  actionText: {
    color: "#2563eb",
    fontWeight: "600",
    fontSize: 16,
  },
  pickerBox: {
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: Platform.OS === "ios" ? 24 : 8,
  },
});
