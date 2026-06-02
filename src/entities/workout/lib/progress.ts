import { Workout } from "../model/types";

export const calculateExerciseProgressAvg = (workouts: Workout[]): number => {
  const sorted = [...workouts].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  const exerciseSeries = new Map<string, number[]>();
  sorted.forEach((workout) => {
    const exerciseE1rm = (
      workout as Workout & { exercise_e1rm?: Record<string, number> }
    ).exercise_e1rm;
    if (!exerciseE1rm) return;

    workout.exercises.forEach((ex) => {
      const key = ex.name.trim().toLowerCase();
      const value = exerciseE1rm[key];
      if (value === undefined || value === null) return;

      const list = exerciseSeries.get(key) ?? [];
      list.push(value);
      exerciseSeries.set(key, list);
    });
  });

  const deltas: number[] = [];
  exerciseSeries.forEach((values) => {
    if (values.length < 2) return;
    for (let i = 1; i < values.length; i++) {
      const prev = values[i - 1];
      const curr = values[i];
      if (prev === 0) continue;
      deltas.push(((curr - prev) / prev) * 100);
    }
  });

  if (!deltas.length) return 0;

  return deltas.reduce((sum, value) => sum + value, 0) / deltas.length;
};
