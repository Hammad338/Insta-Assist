// src/screens/ServiceUserScreen.tsx
import React from "react";
import { View, FlatList, StyleSheet } from "react-native";
import { CATEGORIES } from "../constants/categories";
import ServiceCard from "../components/ServiceCard";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "ServiceUser">;

export default function ServiceUserScreen({ navigation }: Props) {
  return (
    <View style={styles.wrapper}>
      <FlatList
        data={CATEGORIES}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <ServiceCard
            cat={item}
            onPress={() => navigation.navigate("UserForm", { categoryId: item.id })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#f3f4f6" },
});
