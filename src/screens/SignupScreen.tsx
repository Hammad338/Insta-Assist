import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import TextInputField from "../components/TextInputField";
import PrimaryButton from "../components/PrimaryButton";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { supabase } from "../lib/supabase";

type Props = NativeStackScreenProps<RootStackParamList, "Signup">;

export default function SignupScreen({ navigation }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [loading, setLoading] = useState(false);

  const onSignup = async () => {
    if (!name || !email || !pwd) {
      Alert.alert("Missing", "Please fill all fields.");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: pwd,
      });
      if (error) throw error;

      // If email confirmations are OFF, session exists and we can upsert profile now.
      // If confirmations are ON, session is null; we'll upsert after the first login.
      const uid = data.session?.user?.id;
      if (uid) {
        const { error: upsertErr } = await supabase
          .from("profiles")
          .upsert({ user_id: uid, full_name: name });
        if (upsertErr) throw upsertErr;
        Alert.alert("Welcome!", "Account created.");
        navigation.replace("Dashboard");
        return;
      }

      // Confirmation required
      Alert.alert(
        "Confirm your email",
        `We sent a confirmation link to:\n\n${email}\n\nOpen it, then log in.`
      );
      navigation.replace("Login");
    } catch (e: any) {
      Alert.alert("Sign up failed", e?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.brand}>InstaAssist</Text>
      <View style={styles.card}>
        <Text style={styles.title}>Sign Up</Text>
        <TextInputField label="Full Name" value={name} onChangeText={setName} placeholder="Enter full name..." />
        <TextInputField label="Email" value={email} onChangeText={setEmail} placeholder="Enter email..." autoCapitalize="none" keyboardType="email-address" />
        <TextInputField label="Password" value={pwd} onChangeText={setPwd} placeholder="Enter password..." secureTextEntry />
        <PrimaryButton title={loading ? "Creating..." : "Sign Up"} onPress={onSignup} />
        <Text style={styles.link} onPress={() => navigation.navigate("Login")}>
          Already have an account?
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper:{ flex:1, backgroundColor:"#14b8a6", padding:20, paddingTop:60 },
  brand:{ color:"#fff", fontSize:36, fontWeight:"800", textAlign:"center", marginBottom:24 },
  card:{ backgroundColor:"#fff", borderRadius:16, padding:20, gap:8 },
  title:{ fontSize:22, fontWeight:"800", color:"#14b8a6", textAlign:"center", marginBottom:8 },
  link:{ textAlign:"center", marginTop:12, color:"#2563eb", fontWeight:"700" },
});
