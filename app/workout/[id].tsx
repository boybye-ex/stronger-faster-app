import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "@/lib/supabase";
import type { Exercise, WorkoutExercise, WorkoutPlan } from "@/types";

type WorkoutExerciseWithExercise = WorkoutExercise & {
  exercises: Exercise | null;
};

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [rows, setRows] = useState<WorkoutExerciseWithExercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkout = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    const { data: planData, error: planError } = await supabase
      .from("workout_plans")
      .select("*")
      .eq("id", id)
      .single();

    if (planError || !planData) {
      setError(planError?.message ?? "Workout not found");
      setLoading(false);
      return;
    }
    setPlan(planData as WorkoutPlan);

    const { data: exercisesData, error: exercisesError } = await supabase
      .from("workout_exercises")
      .select("*, exercises(*)")
      .eq("workout_plan_id", id)
      .order("order_index", { ascending: true });

    if (exercisesError) {
      setError(exercisesError.message);
      setLoading(false);
      return;
    }
    setRows((exercisesData as WorkoutExerciseWithExercise[]) ?? []);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchWorkout();
  }, [fetchWorkout]);

  if (loading) {
    return (
      <SafeAreaView style={styles.centered} edges={["top"]}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading workout…</Text>
      </SafeAreaView>
    );
  }

  if (error || !plan) {
    return (
      <SafeAreaView style={[styles.centered, styles.padded]} edges={["top"]}>
        <Text style={styles.errorText}>{error ?? "Workout not found."}</Text>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>Go back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.planName}>{plan.name}</Text>
          {plan.description ? (
            <Text style={styles.planDescription}>{plan.description}</Text>
          ) : null}
        </View>

        {rows.length === 0 ? (
          <Text style={styles.emptyText}>No exercises in this plan yet.</Text>
        ) : (
          rows.map((row) => {
            const exercise = row.exercises;
            const badgeLabel = `${row.sets} sets × ${row.reps_target} reps`;
            return (
              <View key={row.id} style={styles.card}>
                <Text style={styles.exerciseName}>
                  {exercise?.name ?? "Unknown exercise"}
                </Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{badgeLabel}</Text>
                </View>
                {row.notes ? (
                  <View style={styles.notesSection}>
                    <Text style={styles.notesLabel}>Notes</Text>
                    <Text style={styles.notesText}>{row.notes}</Text>
                  </View>
                ) : null}
              </View>
            );
          })
        )}

        <Pressable
          style={styles.startButton}
          onPress={() => router.push(`/workout/active/${id}`)}
        >
          <Text style={styles.startButtonText}>Start Workout</Text>
        </Pressable>
      </ScrollView>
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
  padded: { padding: 24 },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: "#71717a",
  },
  errorText: {
    textAlign: "center",
    fontSize: 16,
    color: "#18181b",
  },
  backButton: { marginTop: 16 },
  backButtonText: {
    fontSize: 16,
    color: "#059669",
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 20,
  },
  planName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#18181b",
  },
  planDescription: {
    marginTop: 6,
    fontSize: 15,
    color: "#71717a",
    lineHeight: 22,
  },
  emptyText: {
    fontSize: 15,
    color: "#71717a",
    marginBottom: 24,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#18181b",
  },
  badge: {
    alignSelf: "flex-start",
    marginTop: 8,
    backgroundColor: "#f4f4f5",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#52525b",
  },
  notesSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e4e4e7",
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#71717a",
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    color: "#52525b",
    fontStyle: "italic",
    lineHeight: 20,
  },
  startButton: {
    marginTop: 24,
    backgroundColor: "#059669",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },
});
