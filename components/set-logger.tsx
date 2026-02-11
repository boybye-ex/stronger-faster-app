import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

export interface SetLoggerSet {
  completed: boolean;
  weight: string;
  reps: string;
}

export interface SetLoggerProps {
  setIndex: number;
  value: SetLoggerSet;
  onChange: (value: SetLoggerSet) => void;
}

export function SetLogger({ setIndex, value, onChange }: SetLoggerProps) {
  const toggleCompleted = () => {
    onChange({ ...value, completed: !value.completed });
  };

  return (
    <View style={styles.row}>
      <Pressable
        style={[styles.checkbox, value.completed && styles.checkboxChecked]}
        onPress={toggleCompleted}
      >
        {value.completed ? <Text style={styles.checkmark}>✓</Text> : null}
      </Pressable>
      <Text style={styles.setLabel}>Set {setIndex + 1}</Text>
      <TextInput
        style={styles.input}
        placeholder="Weight"
        placeholderTextColor="#a1a1aa"
        keyboardType="decimal-pad"
        value={value.weight}
        onChangeText={(v) => onChange({ ...value, weight: v })}
      />
      <TextInput
        style={styles.input}
        placeholder="Reps"
        placeholderTextColor="#a1a1aa"
        keyboardType="number-pad"
        value={value.reps}
        onChangeText={(v) => onChange({ ...value, reps: v })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 10,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#d4d4d8",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    borderColor: "#059669",
    backgroundColor: "#059669",
  },
  checkmark: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  setLabel: {
    width: 44,
    fontSize: 14,
    color: "#71717a",
  },
  input: {
    flex: 1,
    backgroundColor: "#f4f4f5",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#18181b",
  },
});
