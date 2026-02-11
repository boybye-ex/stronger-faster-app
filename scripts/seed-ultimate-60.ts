/**
 * Seeds "The Ultimate 60-Minute Workout" into Supabase.
 *
 * Prerequisites:
 * - Exercises table populated (run seed-exercises or ensure these names exist):
 *   Bench Press, Inclined Bench Press, Barbell Rows, Front Lat Pull-Downs,
 *   Overhead Triceps Extensions, Barbell Curls, Seated Military Press,
 *   Squats, Stiff-Legged Dead Lifts
 *
 * Run: npx tsx scripts/seed-ultimate-60.ts
 * (Or: node --loader ts-node/esm scripts/seed-ultimate-60.ts)
 *
 * Requires EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in env.
 */

import { createClient } from "@supabase/supabase-js";
import type { Database } from "../types";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error(
    "Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. Set them in .env or the environment."
  );
  process.exit(1);
}

const supabase = createClient<Database>(url, key);

const ULTIMATE_60 = {
  name: "The Ultimate 60-Minute Workout",
  description:
    "The optimal volume for mass gains. High intensity, short rest (60s).",
  exercises: [
    {
      name: "Bench Press",
      sets: 3,
      reps: "8-12",
      rest: 60,
      notes: "Lower bar to nipple line. Do not bounce off chest.",
    },
    {
      name: "Inclined Bench Press",
      sets: 2,
      reps: "8-12",
      rest: 60,
      notes: "Lower to 2 inches below collarbone.",
    },
    {
      name: "Barbell Rows",
      sets: 3,
      reps: "8-12",
      rest: 60,
      notes: "Keep upper body parallel to floor. Touch bar to chest.",
    },
    {
      name: "Front Lat Pull-Downs",
      sets: 2,
      reps: "8-12",
      rest: 60,
      notes: "Pull to collarbone. Squeeze shoulder blades.",
    },
    {
      name: "Overhead Triceps Extensions",
      sets: 4,
      reps: "10-15",
      rest: 45,
      notes: "Keep upper arms close to head. Elbows forward.",
    },
    {
      name: "Barbell Curls",
      sets: 3,
      reps: "10-15",
      rest: 45,
      notes: "Do not swing weight.",
    },
    {
      name: "Seated Military Press",
      sets: 2,
      reps: "8-12",
      rest: 60,
      notes: "Do not rock or sway.",
    },
    {
      name: "Squats",
      sets: 4,
      reps: "8-12",
      rest: 60,
      notes: "Thighs parallel to floor. Do not lean forward.",
    },
    {
      name: "Stiff-Legged Dead Lifts",
      sets: 3,
      reps: "10-15",
      rest: 60,
      notes: "Keep back straight. Bar close to shins.",
    },
  ],
};

async function main() {
  console.log("Seeding Ultimate 60-Minute Workout…");

  // 1) Upsert workout plan (by name: select first, or insert)
  const { data: existingPlan } = await supabase
    .from("workout_plans")
    .select("id")
    .eq("name", ULTIMATE_60.name)
    .maybeSingle();

  let planId: string;

  if (existingPlan?.id) {
    planId = existingPlan.id;
    console.log("Workout plan already exists:", planId);
    const { error: updateErr } = await supabase
      .from("workout_plans")
      .update({
        description: ULTIMATE_60.description,
        updated_at: new Date().toISOString(),
      })
      .eq("id", planId);
    if (updateErr) {
      console.error("Failed to update plan:", updateErr.message);
    }
  } else {
    const { data: inserted, error: insertErr } = await supabase
      .from("workout_plans")
      .insert({
        name: ULTIMATE_60.name,
        description: ULTIMATE_60.description,
      })
      .select("id")
      .single();
    if (insertErr || !inserted?.id) {
      console.error("Failed to insert plan:", insertErr?.message);
      process.exit(1);
    }
    planId = inserted.id;
    console.log("Inserted workout plan:", planId);
  }

  // 2) Fetch all exercises to map name -> id
  const { data: allExercises, error: exErr } = await supabase
    .from("exercises")
    .select("id, name");
  if (exErr) {
    console.error("Failed to fetch exercises:", exErr.message);
    process.exit(1);
  }

  const nameToId = new Map<string, string>();
  (allExercises ?? []).forEach((e) => nameToId.set(e.name, e.id));

  // 3) Delete existing workout_exercises for this plan so we can re-seed
  const { error: deleteErr } = await supabase
    .from("workout_exercises")
    .delete()
    .eq("workout_plan_id", planId);
  if (deleteErr) {
    console.error("Failed to clear existing workout_exercises:", deleteErr.message);
  }

  // 4) Insert workout_exercises (create missing exercises by name if desired)
  const toInsert: {
    workout_plan_id: string;
    exercise_id: string;
    sets: number;
    reps_target: string;
    rest_seconds: number;
    notes: string | null;
    order_index: number;
  }[] = [];

  for (let i = 0; i < ULTIMATE_60.exercises.length; i++) {
    const ex = ULTIMATE_60.exercises[i];
    const exerciseId = nameToId.get(ex.name);
    if (!exerciseId) {
      console.warn(
        `Exercise "${ex.name}" not found in exercises table. Insert the exercise first or add it to your seed. Skipping.`
      );
      continue;
    }
    toInsert.push({
      workout_plan_id: planId,
      exercise_id: exerciseId,
      sets: ex.sets,
      reps_target: ex.reps,
      rest_seconds: ex.rest,
      notes: ex.notes ?? null,
      order_index: i + 1,
    });
  }

  if (toInsert.length === 0) {
    console.error("No workout_exercises to insert. Ensure exercises exist.");
    process.exit(1);
  }

  const { error: weErr } = await supabase
    .from("workout_exercises")
    .insert(toInsert);

  if (weErr) {
    console.error("Failed to insert workout_exercises:", weErr.message);
    process.exit(1);
  }

  console.log(`Inserted ${toInsert.length} workout_exercises. Done.`);
}

main();
