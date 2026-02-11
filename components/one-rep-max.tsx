import { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

/**
 * Estimated 1-Rep Max (1RM) using the formula:
 * 1RM ≈ Weight × (1 + Reps / 30)
 * (Epley-style simplification; PDF Page 18 strength metrics.)
 */
export function oneRepMax(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps >= 30) return weightKg * 2;
  return weightKg * (1 + reps / 30);
}

export interface OneRepMaxProps {
  /** Pre-fill weight (e.g. from SetLogger). */
  weight?: string;
  /** Pre-fill reps. */
  reps?: string;
  /** Show compact (inline) or full card. */
  variant?: "inline" | "card";
}

export function OneRepMax({
  weight: initialWeight = "",
  reps: initialReps = "",
  variant = "inline",
}: OneRepMaxProps) {
  const [weight, setWeight] = useState(initialWeight);
  const [reps, setReps] = useState(initialReps);

  const estimated = useMemo(() => {
    const w = parseFloat(weight);
    const r = parseInt(reps, 10);
    if (Number.isNaN(w) || Number.isNaN(r) || w <= 0 || r <= 0) return null;
    return oneRepMax(w, r);
  }, [weight, reps]);

  const containerStyle = variant === "card" ? styles.card : styles.inline;

  return (
    <View style={containerStyle}>
      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder="Weight (kg)"
          placeholderTextColor="#a1a1aa"
          keyboardType="decimal-pad"
          value={weight}
          onChangeText={setWeight}
        />
        <TextInput
          style={styles.input}
          placeholder="Reps"
          placeholderTextColor="#a1a1aa"
          keyboardType="number-pad"
          value={reps}
          onChangeText={setReps}
        />
      </View>
      {estimated != null && (
        <Text style={styles.result}>
          Est. 1RM: <Text style={styles.resultValue}>{estimated.toFixed(1)} kg</Text>
          {" "}({(estimated * 2.205).toFixed(1)} lbs)
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  inline: {
    marginTop: 4,
  },
  card: {
    backgroundColor: "#f4f4f5",
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: "#18181b",
  },
  result: {
    marginTop: 6,
    fontSize: 13,
    color: "#52525b",
  },
  resultValue: {
    fontWeight: "700",
    color: "#059669",
  },
});
