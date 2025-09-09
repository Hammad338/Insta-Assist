import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, RefreshControl, Image } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { supabase } from "../lib/supabase";

type Props = NativeStackScreenProps<RootStackParamList, "MyOffers">;

type OfferRow = {
  id: string;
  service: string;
  address: string;
  when_ts: string;
  phone: string;
  ack: boolean;
  id_front_url: string | null;
  id_back_url: string | null;
  created_at: string;
};

type WithSigned = OfferRow & {
  frontSigned?: string;
  backSigned?: string;
};

export default function MyOffersScreen({}: Props) {
  const [rows, setRows] = useState<WithSigned[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

  const sign = async (path?: string | null) => {
    if (!path) return undefined;
    const { data, error } = await supabase.storage.from("id-docs").createSignedUrl(path, 60 * 5);
    if (error) return undefined;
    return data.signedUrl;
  };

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
        .from("helper_offers")
        .select("id, service, address, when_ts, phone, ack, id_front_url, id_back_url, created_at")
        .eq("user_id", uid)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const base = (data ?? []) as OfferRow[];

      // sign URLs in parallel (best-effort)
      const signed = await Promise.all(
        base.map(async (row) => ({
          ...row,
          frontSigned: await sign(row.id_front_url ?? undefined),
          backSigned: await sign(row.id_back_url ?? undefined),
        }))
      );
      setRows(signed);
    } catch (e) {
      setRows([]);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const renderItem = ({ item }: { item: WithSigned }) => (
    <View style={styles.card}>
      <Text style={styles.title}>{item.service}</Text>
      <Text style={styles.row}>When: <Text style={styles.value}>{fmtDate(item.when_ts)}</Text></Text>
      <Text style={styles.row}>Address: <Text style={styles.value}>{item.address}</Text></Text>
      <Text style={styles.row}>Phone: <Text style={styles.value}>{item.phone}</Text></Text>
      <Text style={styles.row}>Safety Ack: <Text style={styles.value}>{item.ack ? "Yes" : "No"}</Text></Text>

      {(item.frontSigned || item.backSigned) && (
        <View style={styles.imagesRow}>
          {item.frontSigned ? <Image source={{ uri: item.frontSigned }} style={styles.thumb} /> : null}
          {item.backSigned ? <Image source={{ uri: item.backSigned }} style={styles.thumb} /> : null}
        </View>
      )}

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
      ListEmptyComponent={<Text style={styles.empty}>No offers yet.</Text>}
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
  imagesRow: { flexDirection: "row", gap: 8, marginTop: 8, marginBottom: 4 },
  thumb: { width: 110, height: 75, borderRadius: 8, backgroundColor: "#e5e7eb" },
  meta: { color: "#9ca3af", marginTop: 6, fontSize: 12 },
});
