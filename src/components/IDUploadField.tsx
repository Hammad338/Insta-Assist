import React from "react";
import { View, Text, StyleSheet, Image, Pressable, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";

type Props = {
  label?: string;
  frontUri?: string;
  backUri?: string;
  onChangeFront: (uri?: string) => void;
  onChangeBack: (uri?: string) => void;
};

export default function IDUploadField({
  label = "Please attach both sides of your ID",
  frontUri,
  backUri,
  onChangeFront,
  onChangeBack,
}: Props) {
  const chooseSource = async (side: "front" | "back") => {
    Alert.alert("Pick Image", `Select ${side === "front" ? "front" : "back"} side`, [
      { text: "Camera", onPress: () => pick(side, "camera") },
      { text: "Photo Library", onPress: () => pick(side, "library") },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const pick = async (side: "front" | "back", from: "camera" | "library") => {
    try {
      if (from === "camera") {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") return;
        const res = await ImagePicker.launchCameraAsync({ quality: 0.7, allowsEditing: true });
        if (!res.canceled) (side === "front" ? onChangeFront : onChangeBack)(res.assets[0].uri);
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") return;
        const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, allowsEditing: true });
        if (!res.canceled) (side === "front" ? onChangeFront : onChangeBack)(res.assets[0].uri);
      }
    } catch {}
  };

  const Slot = ({
    title,
    uri,
    onPress,
    onRemove,
  }: {
    title: string;
    uri?: string;
    onPress: () => void;
    onRemove: () => void;
  }) => (
    <View style={styles.slot}>
      <Text style={styles.slotTitle}>{title}</Text>
      {uri ? (
        <View style={styles.previewRow}>
          <Image source={{ uri }} style={styles.preview} />
          <Pressable onPress={onPress} style={styles.linkBtn}>
            <Text style={styles.link}>Change</Text>
          </Pressable>
          <Pressable onPress={onRemove} style={[styles.linkBtn, { marginLeft: 8 }]}>
            <Text style={[styles.link, { color: "#ef4444" }]}>Remove</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable onPress={onPress} style={styles.addBox}>
          <Text style={styles.addText}>Add photo</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Slot
        title="Front of ID"
        uri={frontUri}
        onPress={() => chooseSource("front")}
        onRemove={() => onChangeFront(undefined)}
      />
      <Slot
        title="Back of ID"
        uri={backUri}
        onPress={() => chooseSource("back")}
        onRemove={() => onChangeBack(undefined)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 12 },
  label: { color: "#374151", marginBottom: 6, fontWeight: "600" },
  slot: { marginBottom: 10 },
  slotTitle: { color: "#6b7280", marginBottom: 6 },
  addBox: {
    height: 100,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#d1d5db",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fafafa",
  },
  addText: { color: "#2563eb", fontWeight: "700" },
  previewRow: { flexDirection: "row", alignItems: "center" },
  preview: { width: 100, height: 70, borderRadius: 8, marginRight: 10, backgroundColor: "#e5e7eb" },
  linkBtn: { paddingVertical: 6, paddingHorizontal: 4 },
  link: { color: "#2563eb", fontWeight: "700" },
});
