import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";
import { SafeAreaView } from "react-native-safe-area-context";

import { OneRepMax } from "@/components/one-rep-max";
import { RestTimer } from "@/components/rest-timer";
import { SetLogger, type SetLoggerSet } from "@/components/set-logger";
import { supabase } from "@/lib/supabase";
import type {
  Exercise,
  UserLogInsert,
  WorkoutExercise,
  WorkoutPlan,
} from "@/types";

type WorkoutExerciseWithExercise = WorkoutExercise & {
  exercises: Exercise | null;
};

type SetLogState = Record<string, SetLoggerSet[]>;

function getInitialSetLogs(rows: WorkoutExerciseWithExercise[]): SetLogState {
  const state: SetLogState = {};
  rows.forEach((row) => {
    state[row.id] = Array.from({ length: row.sets }, () => ({
      completed: false,
      weight: "",
      reps: "",
    }));
  });
  return state;
}

export default function ActiveWorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [rows, setRows] = useState<WorkoutExerciseWithExercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [setLogs, setSetLogs] = useState<SetLogState>({});
  const [finishing, setFinishing] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [totalVolumeLbs, setTotalVolumeLbs] = useState(0);
  const confettiRef = useRef<ConfettiCannon>(null);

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
    const data = (exercisesData as WorkoutExerciseWithExercise[]) ?? [];
    setRows(data);
    setSetLogs(getInitialSetLogs(data));
    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchWorkout();
  }, [fetchWorkout]);

  const updateSetLog = useCallback(
    (workoutExerciseId: string, setIndex: number, value: SetLoggerSet) => {
      setSetLogs((prev) => {
        const arr = [...(prev[workoutExerciseId] ?? [])];
        arr[setIndex] = value;
        return { ...prev, [workoutExerciseId]: arr };
      });
    },
    []
  );

  const handleFinishWorkout = useCallback(async () => {
    setFinishing(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const userId = user?.id ?? null;

    if (!userId) {
      Alert.alert(
        "Not signed in",
        "Sign in to save your workout. For now you can go back without saving.",
        [{ text: "OK" }]
      );
      setFinishing(false);
      return;
    }

    const now = new Date().toISOString();
    const inserts: UserLogInsert[] = [];

    rows.forEach((row) => {
      const logs = setLogs[row.id] ?? [];
      const completed = logs.filter((s) => s.completed);
      const repsCompleted = completed
        .map((s) => (s.reps.trim() ? parseInt(s.reps, 10) : 0))
        .filter((n) => !Number.isNaN(n));
      const weightStr = completed.find((s) => s.weight.trim())?.weight?.trim();
      const weightKg = weightStr
        ? parseFloat(weightStr)
        : null;

      if (completed.length > 0 && row.exercises) {
        inserts.push({
          user_id: userId,
          exercise_id: row.exercise_id,
          workout_plan_id: id ?? null,
          completed_at: now,
          sets_completed: completed.length,
          reps_completed: repsCompleted.length ? repsCompleted : [0],
          weight_used_kg: Number.isFinite(weightKg) ? weightKg : null,
          notes: null,
        });
      }
    });

    let totalVolumeKg = 0;
    rows.forEach((row) => {
      const logs = setLogs[row.id] ?? [];
      logs.filter((s) => s.completed).forEach((s) => {
        const w = s.weight.trim() ? parseFloat(s.weight) : 0;
        const r = s.reps.trim() ? parseInt(s.reps, 10) : 0;
        if (Number.isFinite(w) && !Number.isNaN(r)) totalVolumeKg += w * r;
      });
    });
    const totalLbs = Math.round(totalVolumeKg * 2.205);

    if (inserts.length > 0) {
      const { error: insertError } = await supabase
        .from("user_logs")
        .insert(inserts);

      if (insertError) {
        Alert.alert("Error saving", insertError.message);
        setFinishing(false);
        return;
      }
    }

    setFinishing(false);
    setTotalVolumeLbs(totalLbs);
    confettiRef.current?.start?.();
    setShowSuccessModal(true);
  }, [id, rows, setLogs]);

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
          <Text style={styles.subtitle}>Log your sets</Text>
        </View>

        {rows.map((row) => {
          const exercise = row.exercises;
          const logs = setLogs[row.id] ?? [];
          return (
            <View key={row.id} style={styles.exerciseBlock}>
              <Text style={styles.exerciseName}>
                {exercise?.name ?? "Unknown exercise"}
              </Text>
              <Text style={styles.target}>
                {row.sets} sets × {row.reps_target} reps
              </Text>
              {Array.from({ length: row.sets }, (_, i) => (
                <SetLogger
                  key={`${row.id}-${i}`}
                  setIndex={i}
                  value={logs[i] ?? { completed: false, weight: "", reps: "" }}
                  onChange={(v) => updateSetLog(row.id, i, v)}
                />
              ))}
              <OneRepMax variant="card" />
            </View>
          );
        })}

        <Pressable
          style={[styles.finishButton, finishing && styles.finishButtonDisabled]}
          onPress={handleFinishWorkout}
          disabled={finishing}
        >
          <Text style={styles.finishButtonText}>
            {finishing ? "Saving…" : "Finish Workout"}
          </Text>
        </Pressable>
      </ScrollView>

      <RestTimer defaultSeconds={60} />

      <ConfettiCannon
        ref={confettiRef}
        count={200}
        origin={{ x: Dimensions.get("window").width / 2, y: -20 }}
        autoStart={false}
        fadeOut
      />

      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Great job!</Text>
            <Text style={styles.modalBody}>
              You lifted a total of {totalVolumeLbs} lbs today.
            </Text>
            <Pressable
              style={styles.modalButton}
              onPress={() => {
                setShowSuccessModal(false);
                router.replace("/(tabs)");
              }}
            >
              <Text style={styles.modalButtonText}>Home</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 120,
  },
  header: {
    marginBottom: 20,
  },
  planName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#18181b",
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#71717a",
  },
  exerciseBlock: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  exerciseName: {
    fontSize: 17,
    fontWeight: "600",
    color: "#18181b",
  },
  target: {
    marginTop: 4,
    marginBottom: 12,
    fontSize: 13,
    color: "#71717a",
  },
  finishButton: {
    marginTop: 24,
    backgroundColor: "#059669",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  finishButtonDisabled: {
    opacity: 0.7,
  },
  finishButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 320,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#18181b",
    marginBottom: 8,
  },
  modalBody: {
    fontSize: 16,
    color: "#52525b",
    textAlign: "center",
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: "#059669",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  modalButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#fff",
  },
});
