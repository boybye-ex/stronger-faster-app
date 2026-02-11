import { useRouter } from "expo-router";
import { addDays, format, startOfDay } from "date-fns";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { WeekScheduler, type DaySchedule } from "@/components/week-scheduler";
import { WorkoutCard } from "@/components/workout-card";
import { supabase } from "@/lib/supabase";
import type { UserLog, UserSchedule, WorkoutPlan } from "@/types";

function totalVolume(logs: UserLog[]): number {
  return logs.reduce((acc, log) => {
    const reps = Array.isArray(log.reps_completed)
      ? (log.reps_completed as number[]).reduce((a, b) => a + b, 0)
      : (log.reps_completed as number) ?? 0;
    const weight = log.weight_used_kg ?? 0;
    return acc + weight * reps;
  }, 0);
}

export default function DashboardScreen() {
  const router = useRouter();
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [schedule, setSchedule] = useState<DaySchedule[]>([]);
  const [recentSessions, setRecentSessions] = useState<{ date: string; volume: number }[]>([]);
  const [userEmail, setUserEmail] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const weekStart = startOfDay(new Date());
  const weekDates = Array.from({ length: 7 }, (_, i) => format(addDays(weekStart, i), "yyyy-MM-dd"));

  const fetchData = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    setUserEmail(user.email ?? "there");

    const { data: plansData } = await supabase
      .from("workout_plans")
      .select("*")
      .order("name");
    setPlans(plansData ?? []);

    const { data: scheduleData } = await supabase
      .from("user_schedule")
      .select("*")
      .eq("user_id", user.id)
      .in("date", weekDates);

    const scheduleMap = new Map<string, DaySchedule>();
    weekDates.forEach((d) => scheduleMap.set(d, { date: d, type: null, workout_plan_id: null, notes: null }));
    (scheduleData ?? []).forEach((row: UserSchedule) => {
      scheduleMap.set(row.date, {
        date: row.date,
        type: row.type,
        workout_plan_id: row.workout_plan_id,
        notes: row.notes,
      });
    });
    setSchedule(Array.from(scheduleMap.values()));

    const { data: logsData } = await supabase
      .from("user_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("completed_at", { ascending: false })
      .limit(100);

    const bySession = new Map<string, UserLog[]>();
    (logsData ?? []).forEach((log) => {
      const key = log.completed_at;
      if (!bySession.has(key)) bySession.set(key, []);
      bySession.get(key)!.push(log);
    });
    const sessions = Array.from(bySession.entries())
      .slice(0, 3)
      .map(([date, logs]) => ({
        date,
        volume: totalVolume(logs),
      }));
    setRecentSessions(sessions);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleScheduleChange = useCallback(
    async (date: string, type: "workout" | "rest", workoutPlanId?: string) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from("user_schedule").upsert(
        {
          user_id: user.id,
          date,
          type,
          workout_plan_id: type === "workout" ? workoutPlanId ?? null : null,
          notes: null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,date" }
      );
      fetchData();
    },
    [fetchData]
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.centered} edges={["top"]}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading…</Text>
      </SafeAreaView>
    );
  }

  const todayKey = format(new Date(), "yyyy-MM-dd");
  const todaySchedule = schedule.find((s) => s.date === todayKey);
  const isRestDay = todaySchedule?.type === "rest";

  const featuredPlan = plans.find(
    (p) => p.name === "The Ultimate 60-Minute Workout"
  );
  const otherPlans = plans.filter((p) => p.id !== featuredPlan?.id);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Welcome back, {userEmail.split("@")[0]}</Text>
        </View>

        <WeekScheduler
          schedule={schedule}
          workoutPlans={plans}
          onScheduleChange={handleScheduleChange}
        />

        {isRestDay ? (
          <View style={styles.restCard}>
            <Text style={styles.restTitle}>Recovery Mode</Text>
            <Text style={styles.restBody}>
              Your muscles grow while you rest. See you tomorrow!
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Quick Start</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {featuredPlan && (
                <View style={styles.featuredWrap}>
                  <WorkoutCard
                    plan={featuredPlan}
                    onPress={() => router.push(`/workout/${featuredPlan.id}`)}
                    style={styles.featuredCard}
                  />
                  <View style={styles.featuredBadge}>
                    <Text style={styles.featuredBadgeText}>Featured</Text>
                  </View>
                </View>
              )}
              {otherPlans.map((plan) => (
                <View key={plan.id} style={styles.planCardWrap}>
                  <WorkoutCard
                    plan={plan}
                    onPress={() => router.push(`/workout/${plan.id}`)}
                  />
                </View>
              ))}
            </ScrollView>
          </>
        )}

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {recentSessions.length === 0 ? (
          <Text style={styles.emptyText}>No workouts yet. Start one above!</Text>
        ) : (
          recentSessions.map((session) => {
            const d = new Date(session.date);
            const dateLabel = d.toLocaleDateString(undefined, {
              weekday: "short",
              month: "short",
              day: "numeric",
            });
            const volumeLbs = (session.volume * 2.205).toFixed(0);
            return (
              <View key={session.date} style={styles.recentCard}>
                <Text style={styles.recentDate}>{dateLabel}</Text>
                <Text style={styles.recentVolume}>
                  Total volume: {volumeLbs} lbs
                </Text>
              </View>
            );
          })
        )}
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
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: "#71717a",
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
  greeting: {
    fontSize: 24,
    fontWeight: "700",
    color: "#18181b",
  },
  restCard: {
    backgroundColor: "#ecfdf5",
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#a7f3d0",
  },
  restTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#065f46",
    marginBottom: 8,
  },
  restBody: {
    fontSize: 15,
    color: "#047857",
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#18181b",
    marginBottom: 12,
  },
  horizontalList: {
    gap: 12,
    paddingBottom: 8,
    marginBottom: 24,
  },
  featuredWrap: {
    width: Dimensions.get("window").width * 0.75,
    position: "relative",
  },
  featuredCard: {
    borderWidth: 2,
    borderColor: "#059669",
  },
  featuredBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#059669",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  featuredBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
  },
  planCardWrap: {
    width: Dimensions.get("window").width * 0.65,
  },
  emptyText: {
    fontSize: 15,
    color: "#71717a",
  },
  recentCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  recentDate: {
    fontSize: 16,
    fontWeight: "600",
    color: "#18181b",
  },
  recentVolume: {
    marginTop: 4,
    fontSize: 14,
    color: "#71717a",
  },
});
