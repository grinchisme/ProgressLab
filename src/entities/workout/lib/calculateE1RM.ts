import { Exercise, ExerciseSet } from "../model/types";

export const calculateSetE1RM = (weight: number, reps: number): number => {
  return weight * (1 + reps / 30);
};

export const calculateExerciseE1RM = (sets: ExerciseSet[]): number => {
  if (sets.length === 0) return 0;

  return sets.reduce((max, set) => {
    const e1rm = calculateSetE1RM(set.weight, set.reps);
    return e1rm > max ? e1rm : max;
  }, 0);
};

export const calculateWorkoutE1RM = (exercises: Exercise[]): number => {
  return exercises.reduce((sum, exercise) => {
    return sum + calculateExerciseE1RM(exercise.sets);
  }, 0);
};

export const calculateExerciseE1RMMap = (
  exercises: Exercise[],
): Record<string, number> => {
  return exercises.reduce<Record<string, number>>((acc, exercise) => {
    const key = exercise.name.trim().toLowerCase();
    acc[key] = calculateExerciseE1RM(exercise.sets);
    return acc;
  }, {});
};
