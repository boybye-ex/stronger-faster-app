import { format, addDays, startOfDay, isSameDay, parseISO } from "date-fns";
import { useCallback, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { IconSymbol } from "@/components/ui/icon-symbol";
import type { WorkoutPlan } from "@/types";

export interface DaySchedule {
  date: string;
  type: "workout" | "rest" | null;
  workout_plan_id: string | null;
  workout_plan_name?: string;
  notes: string | null;
}

export interface WeekSchedulerProps {
  schedule: DaySchedule[];
  workoutPlans: WorkoutPlan[];
  onScheduleChange: (date: string, type: "workout" | "rest", workoutPlanId?: string) => Promise<void>;
}

function DayCell({
  day,
  label,
  type,
  isToday,
  onPress,
}: {
  day: Date;
  label: string;
  type: "workout" | "rest" | null;
  isToday: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[styles.dayCell, isToday && styles.dayCellToday]}
      onPress={onPress}
    >
      <Text style={[styles.dayLabel, isToday && styles.dayLabelToday]}>
        {label}
      </Text>
      <Text style={styles.dateNum}>{format(day, "d")}</Text>
      {type === "rest" && (
        <View style={styles.iconWrap}>
          <Text style={styles.zzz}>Zzz</Text>
        </View>
      )}
      {type === "workout" && (
        <View style={styles.iconWrap}>
          <IconSymbol name="dumbbell.fill" size={18} color="#059669" />
        </View>
      )}
    </Pressable>
  );
}

export function WeekScheduler({
  schedule,
  workoutPlans,
  onScheduleChange,
}: WeekSchedulerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const scheduleByDate = new Map<string, DaySchedule>();
  schedule.forEach((s) => scheduleByDate.set(s.date, s));

  const days = Array.from({ length: 7 }, (_, i) => addDays(startOfDay(new Date()), i));

  const handleDayPress = useCallback((date: Date) => {
    setSelectedDate(format(date, "yyyy-MM-dd"));
    setModalVisible(true);
  }, []);

  const handleMarkRest = useCallback(async () => {
    if (!selectedDate) return;
    await onScheduleChange(selectedDate, "rest");
    setModalVisible(false);
    setSelectedDate(null);
  }, [selectedDate, onScheduleChange]);

  const handleSelectWorkout = useCallback(
    async (plan: WorkoutPlan) => {
      if (!selectedDate) return;
      await onScheduleChange(selectedDate, "workout", plan.id);
      setModalVisible(false);
      setSelectedDate(null);
    },
    [selectedDate, onScheduleChange]
  );

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {days.map((day) => {
          const dateKey = format(day, "yyyy-MM-dd");
          const s = scheduleByDate.get(dateKey);
          const isToday = isSameDay(day, new Date());
          const label = format(day, "EEE");
          return (
            <DayCell
              key={dateKey}
              day={day}
              label={label}
              type={s?.type ?? null}
              isToday={isToday}
              onPress={() => handleDayPress(day)}
            />
          );
        })}
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>
              Schedule for {selectedDate ? format(parseISO(selectedDate), "EEE, MMM d") : ""}
            </Text>
            <Pressable style={styles.modalOption} onPress={handleMarkRest}>
              <Text style={styles.zzz}>Zzz</Text>
              <Text style={styles.modalOptionText}>Mark as Rest</Text>
            </Pressable>
            <Text style={styles.modalSubtitle}>Select Workout</Text>
            {workoutPlans.length > 0 && (
              <ScrollView
                style={styles.planList}
                contentContainerStyle={styles.planListContent}
              >
                {workoutPlans.map((plan) => (
                  <Pressable
                    key={plan.id}
                    style={styles.planItem}
                    onPress={() => handleSelectWorkout(plan)}
                  >
                    <Text style={styles.planItemText}>{plan.name}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            <Pressable style={styles.modalCancel} onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  scrollContent: {
    gap: 8,
    paddingVertical: 4,
  },
  dayCell: {
    width: 56,
    height: 80,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dayCellToday: {
    borderWidth: 2,
    borderColor: "#059669",
  },
  dayLabel: {
    fontSize: 12,
    color: "#71717a",
  },
  dayLabelToday: {
    color: "#059669",
    fontWeight: "600",
  },
  dateNum: {
    fontSize: 18,
    fontWeight: "700",
    color: "#18181b",
    marginTop: 2,
  },
  iconWrap: {
    marginTop: 4,
  },
  zzz: {
    fontSize: 14,
    color: "#059669",
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 24,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#18181b",
    marginBottom: 16,
    textAlign: "center",
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#f4f4f5",
    borderRadius: 10,
    marginBottom: 16,
  },
  modalOptionText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#18181b",
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#71717a",
    marginBottom: 8,
  },
  planList: {
    maxHeight: 200,
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 12,
  },
  planListContent: {
    padding: 8,
    gap: 4,
  },
  planItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#f4f4f5",
    borderRadius: 10,
  },
  planItemText: {
    fontSize: 15,
    color: "#18181b",
  },
  modalCancel: {
    paddingVertical: 14,
    alignItems: "center",
  },
  modalCancelText: {
    fontSize: 16,
    color: "#71717a",
  },
});
