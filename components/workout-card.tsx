import { View, Text, Pressable, StyleSheet, type ViewProps } from "react-native";

import type { WorkoutPlan } from "@/types";

export interface WorkoutCardProps extends ViewProps {
  plan: WorkoutPlan;
  onPress?: () => void;
}

export function WorkoutCard({ plan, onPress, style, ...rest }: WorkoutCardProps) {
  const content = (
    <View style={[styles.card, style]} {...rest}>
      <Text style={styles.title} numberOfLines={2}>
        {plan.name}
      </Text>
      {plan.description ? (
        <Text style={styles.description} numberOfLines={3}>
          {plan.description}
        </Text>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => (pressed ? [styles.pressed] : undefined)}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#18181b",
  },
  description: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: "#71717a",
  },
  pressed: {
    opacity: 0.9,
  },
});
