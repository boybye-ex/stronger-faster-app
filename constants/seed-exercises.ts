/**
 * Exercise definitions derived from the Stronger Faster PDF.
 * Use these to populate the Supabase `exercises` table.
 */
import type { ExerciseInsert } from "@/types";

export const PDF_EXERCISE_NAMES = [
  "Bench Press",
  "Front Lat Pull-Downs",
  "Seated Two-Arm Rows",
  "Biceps Curls",
  "Upright Rows",
  "Desk Dips",
  "Push-Ups",
  "Squats",
  "Lunges",
  "Calf Raises",
  "Overhead Press",
  "Triceps Dips",
  "Crunches",
  "Leg Raises",
] as const;

/**
 * Example: PDF specifies Bench Press as 3 sets, 8–12 reps, 1 min rest,
 * with note "Slowly lower the barbell to your nipple line."
 * Store this in workout_exercises after exercises and workout_plans exist.
 */
export const EXAMPLE_WORKOUT_EXERCISE = {
  sets: 3,
  reps_target: "8-12",
  rest_seconds: 60,
  notes:
    "Slowly lower the barbell to your nipple line.",
} as const;

/** Sample exercise inserts for the PDF movements (IDs assigned by Supabase). */
export const SEED_EXERCISES: Omit<ExerciseInsert, "id">[] = [
  {
    name: "Bench Press",
    description: "Classic chest builder. Lie on bench, grip bar slightly wider than shoulders.",
    muscle_group: "chest",
    equipment_needed: ["barbell", "bench"],
    image_url: null,
  },
  {
    name: "Front Lat Pull-Downs",
    description: "Targets lats. Pull bar to upper chest with controlled motion.",
    muscle_group: "back",
    equipment_needed: ["cable machine", "lat pulldown bar"],
    image_url: null,
  },
  {
    name: "Seated Two-Arm Rows",
    description: "Back and biceps. Can use barbell, dumbbells, or resistance tubing.",
    muscle_group: "back",
    equipment_needed: ["barbell", "dumbbells", "resistance tubing"],
    image_url: null,
  },
  {
    name: "Biceps Curls",
    description: "Isolation for biceps. Can use dumbbells, barbell, or tubing.",
    muscle_group: "biceps",
    equipment_needed: ["dumbbells", "barbell", "resistance tubing"],
    image_url: null,
  },
  {
    name: "Upright Rows",
    description: "Traps and shoulders. Pull weight to chin, elbows high.",
    muscle_group: "shoulders",
    equipment_needed: ["barbell", "dumbbells", "resistance tubing"],
    image_url: null,
  },
  {
    name: "Desk Dips",
    description: "Triceps and chest. Hands on desk or chair, lower and push back up.",
    muscle_group: "triceps",
    equipment_needed: ["desk or chair"],
    image_url: null,
  },
  {
    name: "Push-Ups",
    description: "Chest, shoulders, triceps. No equipment needed.",
    muscle_group: "chest",
    equipment_needed: [],
    image_url: null,
  },
  // Ultimate 60-Minute Workout (scripts/seed-ultimate-60.ts)
  {
    name: "Inclined Bench Press",
    description: "Upper chest emphasis. Lower to 2 inches below collarbone.",
    muscle_group: "chest",
    equipment_needed: ["barbell", "incline bench"],
    image_url: null,
  },
  {
    name: "Barbell Rows",
    description: "Back. Keep upper body parallel to floor. Touch bar to chest.",
    muscle_group: "back",
    equipment_needed: ["barbell"],
    image_url: null,
  },
  {
    name: "Overhead Triceps Extensions",
    description: "Triceps. Keep upper arms close to head. Elbows forward.",
    muscle_group: "triceps",
    equipment_needed: ["dumbbell", "cable", "ez-bar"],
    image_url: null,
  },
  {
    name: "Barbell Curls",
    description: "Biceps. Do not swing weight.",
    muscle_group: "biceps",
    equipment_needed: ["barbell"],
    image_url: null,
  },
  {
    name: "Seated Military Press",
    description: "Shoulders. Do not rock or sway.",
    muscle_group: "shoulders",
    equipment_needed: ["barbell", "dumbbells", "bench"],
    image_url: null,
  },
  {
    name: "Squats",
    description: "Legs. Thighs parallel to floor. Do not lean forward.",
    muscle_group: "legs",
    equipment_needed: ["barbell", "rack"],
    image_url: null,
  },
  {
    name: "Stiff-Legged Dead Lifts",
    description: "Hamstrings and back. Keep back straight. Bar close to shins.",
    muscle_group: "legs",
    equipment_needed: ["barbell"],
    image_url: null,
  },
];
