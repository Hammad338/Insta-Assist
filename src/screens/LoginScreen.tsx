import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import TextInputField from "../components/TextInputField";
import PrimaryButton from "../components/PrimaryButton";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { supabase } from "../lib/supabase";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);

  const onLogin = async () => {
    setLoading(true);
    setNeedsConfirm(false);
    try {
      const { error, data } = await supabase.auth.signInWithPassword({
        email,
        password: pwd,
      });
      if (error) {
        // Supabase typically returns "Email not confirmed"
        if (String(error.message).toLowerCase().includes("confirm")) {
          setNeedsConfirm(true);
        }
        throw error;
      }

      // (Optional) ensure a profile row exists after first login
      const uid = data.user?.id;
      if (uid) {
        await supabase.from("profiles").upsert({ user_id: uid }, { onConflict: "user_id" });
      }

      navigation.replace("Dashboard");
    } catch (e: any) {
      Alert.alert("Login failed", e?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const resendConfirmation = async () => {
    if (!email) return Alert.alert("Email required", "Enter your email first.");
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
      });
      if (error) throw error;
      Alert.alert("Sent", "Confirmation email has been resent. Please check your inbox/spam.");
    } catch (e: any) {
      Alert.alert("Could not resend", e?.message ?? "Unknown error");
    }
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.brand}>InstaAssist</Text>
      <View style={styles.card}>
        <Text style={styles.title}>Log In</Text>
        <TextInputField label="Email" value={email} onChangeText={setEmail} placeholder="Enter email..." autoCapitalize="none" keyboardType="email-address" />
        <TextInputField label="Password" value={pwd} onChangeText={setPwd} placeholder="Enter password..." secureTextEntry />
        <PrimaryButton title={loading ? "Logging in..." : "Log In"} onPress={onLogin} />

        {needsConfirm && (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>
              Your email is not confirmed. Please tap the link we sent to{" "}
              <Text style={{ fontWeight: "800" }}>{email}</Text>.
            </Text>
            <Text style={styles.resend} onPress={resendConfirmation}>
              Resend confirmation email
            </Text>
          </View>
        )}

        <Text style={styles.link} onPress={() => navigation.navigate("Signup")}>
          Create an account
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper:{ flex:1, backgroundColor:"#14b8a6", padding:20, paddingTop:80 },
  brand:{ color:"#fff", fontSize:36, fontWeight:"800", textAlign:"center", marginBottom:24 },
  card:{ backgroundColor:"#fff", borderRadius:16, padding:20, gap:8 },
  title:{ fontSize:22, fontWeight:"800", color:"#14b8a6", textAlign:"center", marginBottom:8 },
  link:{ textAlign:"center", marginTop:12, color:"#2563eb", fontWeight:"700" },
  notice:{ marginTop:12, backgroundColor:"#fef3c7", borderRadius:10, padding:10 },
  noticeText:{ color:"#92400e" },
  resend:{ color:"#2563eb", fontWeight:"800", marginTop:6, textAlign:"center" },
});
