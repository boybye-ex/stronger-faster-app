/**
 * Supabase fitness app database types.
 * Table interfaces use snake_case to align with Postgres/Supabase.
 */

// =============================================================================
// Exercises
// =============================================================================

export interface Exercise {
  id: string;
  name: string;
  description: string | null;
  muscle_group: string;
  equipment_needed: string[];
  image_url: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ExerciseInsert {
  id?: string;
  name: string;
  description?: string | null;
  muscle_group: string;
  equipment_needed: string[];
  image_url?: string | null;
}

export interface ExerciseUpdate {
  name?: string;
  description?: string | null;
  muscle_group?: string;
  equipment_needed?: string[];
  image_url?: string | null;
  updated_at?: string;
}

// =============================================================================
// Workout Plans (e.g. "The Ultimate 30-Minute Workout")
// =============================================================================

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface WorkoutPlanInsert {
  id?: string;
  name: string;
  description?: string | null;
}

export interface WorkoutPlanUpdate {
  name?: string;
  description?: string | null;
  updated_at?: string;
}

// =============================================================================
// Workout Exercises (links Plans to Exercises with sets, reps, rest, notes)
// PDF example: Bench Press — 3 sets, 8–12 reps, 1 min rest,
// Notes: "Slowly lower the barbell to your nipple line."
// =============================================================================

export interface WorkoutExercise {
  id: string;
  workout_plan_id: string;
  exercise_id: string;
  /** Target number of sets (e.g. 3) */
  sets: number;
  /** Rep range as string, e.g. "8-12" or "10" */
  reps_target: string;
  /** Rest between sets in seconds (e.g. 60 for 1 minute) */
  rest_seconds: number;
  /** Instruction from the PDF, e.g. "Slowly lower the barbell to your nipple line." */
  notes: string | null;
  /** Order within the plan (1-based) */
  order_index: number;
  created_at?: string;
  updated_at?: string;
}

export interface WorkoutExerciseInsert {
  id?: string;
  workout_plan_id: string;
  exercise_id: string;
  sets: number;
  reps_target: string;
  rest_seconds: number;
  notes?: string | null;
  order_index: number;
}

export interface WorkoutExerciseUpdate {
  workout_plan_id?: string;
  exercise_id?: string;
  sets?: number;
  reps_target?: string;
  rest_seconds?: number;
  notes?: string | null;
  order_index?: number;
  updated_at?: string;
}

// =============================================================================
// User Logs (what the user actually did)
// =============================================================================

export interface UserLog {
  id: string;
  user_id: string;
  exercise_id: string;
  /** Optional: which plan they were following */
  workout_plan_id: string | null;
  /** When the exercise was completed */
  completed_at: string;
  /** Number of sets actually completed */
  sets_completed: number;
  /** Total reps or JSON array of reps per set */
  reps_completed: number | number[];
  /** Weight used (kg) if applicable */
  weight_used_kg: number | null;
  notes: string | null;
  created_at?: string;
}

export interface UserLogInsert {
  id?: string;
  user_id: string;
  exercise_id: string;
  workout_plan_id?: string | null;
  completed_at: string;
  sets_completed: number;
  reps_completed: number | number[];
  weight_used_kg?: number | null;
  notes?: string | null;
}

export interface UserLogUpdate {
  workout_plan_id?: string | null;
  completed_at?: string;
  sets_completed?: number;
  reps_completed?: number | number[];
  weight_used_kg?: number | null;
  notes?: string | null;
}

// =============================================================================
// User Schedule (rest days & workout planning)
// =============================================================================

export interface UserSchedule {
  id: string;
  user_id: string;
  date: string;
  type: "workout" | "rest";
  workout_plan_id: string | null;
  notes: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface UserScheduleInsert {
  id?: string;
  user_id: string;
  date: string;
  type: "workout" | "rest";
  workout_plan_id?: string | null;
  notes?: string | null;
}

export interface UserScheduleUpdate {
  type?: "workout" | "rest";
  workout_plan_id?: string | null;
  notes?: string | null;
  updated_at?: string;
}

// =============================================================================
// Supabase Database type (for typed client)
// =============================================================================

export interface Database {
  public: {
    Tables: {
      exercises: {
        Row: Exercise;
        Insert: ExerciseInsert;
        Update: ExerciseUpdate;
      };
      workout_plans: {
        Row: WorkoutPlan;
        Insert: WorkoutPlanInsert;
        Update: WorkoutPlanUpdate;
      };
      workout_exercises: {
        Row: WorkoutExercise;
        Insert: WorkoutExerciseInsert;
        Update: WorkoutExerciseUpdate;
      };
      user_logs: {
        Row: UserLog;
        Insert: UserLogInsert;
        Update: UserLogUpdate;
      };
      user_schedule: {
        Row: UserSchedule;
        Insert: UserScheduleInsert;
        Update: UserScheduleUpdate;
      };
    };
  };
}
