import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, RefreshControl } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { supabase } from "../lib/supabase";

type Props = NativeStackScreenProps<RootStackParamList, "MyRequests">;

type RequestRow = {
  id: string;
  category: string;
  address: string;
  when_ts: string;
  phone: string;
  created_at: string;
};

export default function MyRequestsScreen({}: Props) {
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const { data: sess } = await supabase.auth.getSession();
      const uid = sess.session?.user.id;
      if (!uid) {
        setRows([]);
        return;
      }
      const { data, error } = await supabase
        .from("requests")
        .select("id, category, address, when_ts, phone, created_at")
        .eq("user_id", uid)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setRows((data ?? []) as RequestRow[]);
    } catch (e) {
      setRows([]);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const renderItem = ({ item }: { item: RequestRow }) => (
    <View style={styles.card}>
      <Text style={styles.title}>{item.category}</Text>
      <Text style={styles.row}>When: <Text style={styles.value}>{fmtDate(item.when_ts)}</Text></Text>
      <Text style={styles.row}>Address: <Text style={styles.value}>{item.address}</Text></Text>
      <Text style={styles.row}>Phone: <Text style={styles.value}>{item.phone}</Text></Text>
      <Text style={styles.meta}>Created: {fmtDate(item.created_at)}</Text>
    </View>
  );

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={rows}
      keyExtractor={(i) => i.id}
      renderItem={renderItem}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
      ListEmptyComponent={<Text style={styles.empty}>No requests yet.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  empty: { textAlign: "center", color: "#6b7280", marginTop: 40 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
  },
  title: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 6 },
  row: { color: "#374151", marginBottom: 2 },
  value: { fontWeight: "600" },
  meta: { color: "#9ca3af", marginTop: 6, fontSize: 12 },
});
