// src/screens/RequestsScreen.tsx
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import PrimaryButton from "../components/PrimaryButton";
import { useI18n } from "../i18n/LangProvider";
import { theme } from "../theme";

// NOTE: adjust the import path if your helpers live elsewhere.
import {
    loadIncomingRequests,
    acceptRequest,
    declineRequest,
    matchIdFromRequest,
  } from "../lib/requests";
  
type Req = {
  id: string;
  service?: string | null;
  details?: string | null;
  when?: string | null;
  status?: string | null;
  requester_name?: string | null;
};

const PRIMARY = (theme as any)?.colors?.primary ?? "#10b981";

export default function RequestsScreen({ navigation }: any) {
  const { t } = useI18n();

  const [items, setItems] = useState<Req[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadIncomingRequests();
      setItems((data ?? []) as Req[]);
    } catch (e: any) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await loadIncomingRequests();
      setItems((data ?? []) as Req[]);
    } catch (e: any) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const onAccept = useCallback(
    async (id: string) => {
      try {
        await acceptRequest(id);
        await onRefresh();
      } catch (e) {
        console.error(e);
      }
    },
    [onRefresh]
  );

  const onDecline = useCallback(
    async (id: string) => {
      try {
        await declineRequest(id);
        await onRefresh();
      } catch (e) {
        console.error(e);
      }
    },
    [onRefresh]
  );

  const goToChat = useCallback(
    async (requestId: string) => {
      try {
        // Resolve or create a match id for this request
        const matchId = await matchIdFromRequest(requestId);
        if (matchId) {
          navigation.navigate("Chat", { matchId });
        }
      } catch (e) {
        console.error(e);
      }
    },
    [navigation]
  );

  const renderItem = ({ item }: { item: Req }) => {
    return (
      <View style={styles.card}>
        <Text style={styles.service}>
          {item.service ?? item.details ?? t("request")}
        </Text>
        {!!item.requester_name && (
          <Text style={styles.row}>
            {t("from")}: {item.requester_name}
          </Text>
        )}
        {!!item.when && (
          <Text style={styles.at}>
            {t("at")}: {new Date(item.when).toLocaleString()}
          </Text>
        )}
        {!!item.status && (
          <Text style={styles.status}>
            {t("status")}: {item.status}
          </Text>
        )}

        <View style={{ height: 8 }} />

        <View style={{ flexDirection: "row", gap: 8 }}>
          <PrimaryButton
            title={t("accept")}
            onPress={() => onAccept(item.id)}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            title={t("decline")}
            variant="light"
            onPress={() => onDecline(item.id)}
            style={{ flex: 1 }}
          />
        </View>

        <View style={{ height: 8 }} />

        <PrimaryButton
          title={t("openChat")}
          variant="light"
          onPress={() => goToChat(item.id)}
        />
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.list, { alignItems: "center" }]}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(m) => String(m.id)}
      contentContainerStyle={styles.list}
      ListEmptyComponent={
        <Text style={styles.emptyText}>{t("noRequestsYet")}</Text>
      }
      renderItem={renderItem}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12, backgroundColor: "#f3f4f6" },
  emptyText: { textAlign: "center", color: "#6b7280" },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 6 },
  service: { fontSize: 16, fontWeight: "700", color: PRIMARY },
  row: { fontSize: 14, color: "#111827" },
  at: { color: "#6b7280" },
  status: { marginTop: 4, color: "#6b7280" },
});
