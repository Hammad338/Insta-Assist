import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { useI18n } from "../i18n/LangProvider";

type Props = NativeStackScreenProps<RootStackParamList, "Language">;

const Option: React.FC<{ label: string; active: boolean; onPress: () => void }> = ({ label, active, onPress }) => (
  <Pressable onPress={onPress} style={[styles.option, active && styles.optionActive]}>
    <Text style={[styles.optionText, active && styles.optionTextActive]}>{label}</Text>
  </Pressable>
);

export default function LanguageScreen({ navigation }: Props) {
  const { lang, setLang, t } = useI18n();

  return (
    <View style={styles.wrapper}>
      <Text style={styles.brand}>{t("appName")}</Text>
      <View style={styles.card}>
        <Text style={styles.title}>{t("selectLanguage")}</Text>

        <Option label={t("english")} active={lang === "en"} onPress={() => setLang("en")} />
        <Option label={t("german")}  active={lang === "de"} onPress={() => setLang("de")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper:{ flex:1, backgroundColor:"#14b8a6", padding:20, paddingTop:60 },
  brand:{ color:"#fff", fontSize:36, fontWeight:"800", textAlign:"center", marginBottom:24 },
  card:{ backgroundColor:"#fff", borderRadius:16, padding:20, gap:12 },
  title:{ fontSize:20, fontWeight:"800", color:"#111827", marginBottom:4 },
  option:{ borderWidth:1, borderColor:"#e5e7eb", borderRadius:12, paddingVertical:12, paddingHorizontal:14 },
  optionActive:{ borderColor:"#14b8a6", backgroundColor:"#ecfeff" },
  optionText:{ fontSize:16, color:"#111827", textAlign:"center", fontWeight:"600" },
  optionTextActive:{ color:"#0f766e" },
});
