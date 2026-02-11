import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "@/lib/supabase";
import type { Exercise, UserLog } from "@/types";

type LogWithExercise = UserLog & { exercises: Exercise | null };
type Section = { title: string; data: LogWithExercise[] };

type SortMode = "recent" | "heaviest";

export default function HistoryScreen() {
  const [sections, setSections] = useState<Section[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [loading, setLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data: logs, error } = await supabase
      .from("user_logs")
      .select("*, exercises(*)")
      .eq("user_id", user.id)
      .order("completed_at", { ascending: false });

    if (error) {
      setLoading(false);
      return;
    }

    const rows = (logs ?? []) as LogWithExercise[];
    const byDate = new Map<string, LogWithExercise[]>();
    rows.forEach((log) => {
      const dateKey = log.completed_at.slice(0, 10);
      if (!byDate.has(dateKey)) byDate.set(dateKey, []);
      byDate.get(dateKey)!.push(log);
    });

    let sectionList: Section[] = Array.from(byDate.entries()).map(
      ([dateKey, items]) => {
        const d = new Date(dateKey + "Z");
        const title = d.toLocaleDateString(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
        });
        return { title, data: items };
      }
    );

    if (sortMode === "heaviest") {
      sectionList = sectionList
        .map((s) => ({
          ...s,
          maxWeight: Math.max(
            ...s.data.map((l) => l.weight_used_kg ?? 0)
          ),
        }))
        .sort((a, b) => (b.maxWeight ?? 0) - (a.maxWeight ?? 0))
        .map(({ title, data }) => ({ title, data }));
    }

    setSections(sectionList);
    setLoading(false);
  }, [sortMode]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  if (loading) {
    return (
      <SafeAreaView style={styles.centered} edges={["top"]}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading history…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.filterRow}>
        <Text style={styles.sectionTitle}>History</Text>
        <View style={styles.toggle}>
          <Pressable
            style={[styles.toggleBtn, sortMode === "recent" && styles.toggleBtnActive]}
            onPress={() => setSortMode("recent")}
          >
            <Text
              style={[
                styles.toggleBtnText,
                sortMode === "recent" && styles.toggleBtnTextActive,
              ]}
            >
              Most Recent
            </Text>
          </Pressable>
          <Pressable
            style={[styles.toggleBtn, sortMode === "heaviest" && styles.toggleBtnActive]}
            onPress={() => setSortMode("heaviest")}
          >
            <Text
              style={[
                styles.toggleBtnText,
                sortMode === "heaviest" && styles.toggleBtnTextActive,
              ]}
            >
              Heaviest Lift
            </Text>
          </Pressable>
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>{section.title}</Text>
          </View>
        )}
        renderItem={({ item }) => {
          const weight = item.weight_used_kg;
          const topSet =
            weight != null
              ? `${weight} kg`
              : "—";
          return (
            <View style={styles.item}>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.exercises?.name ?? "Unknown"}
              </Text>
              <Text style={styles.itemWeight}>{topSet}</Text>
            </View>
          );
        }}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No workout history yet.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fafafa",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fafafa",
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: "#71717a",
  },
  filterRow: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: "#fff",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e4e4e7",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#18181b",
    marginBottom: 12,
  },
  toggle: {
    flexDirection: "row",
    gap: 8,
  },
  toggleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#f4f4f5",
  },
  toggleBtnActive: {
    backgroundColor: "#059669",
  },
  toggleBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#52525b",
  },
  toggleBtnTextActive: {
    color: "#fff",
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  sectionHeader: {
    backgroundColor: "#fafafa",
    paddingVertical: 8,
    marginBottom: 4,
  },
  sectionHeaderText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#71717a",
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 4,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#18181b",
    flex: 1,
  },
  itemWeight: {
    fontSize: 15,
    fontWeight: "600",
    color: "#059669",
  },
  emptyText: {
    fontSize: 15,
    color: "#71717a",
    textAlign: "center",
    marginTop: 24,
  },
});
