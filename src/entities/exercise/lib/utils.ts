import { Exercise } from '../workout/model/types';

/**
 * Calculate volume for a single set
 */
export const calculateSetVolume = (weight: number, reps: number): number => {
  return weight * reps;
};

/**
 * Calculate total volume for an exercise
 */
export const calculateExerciseVolume = (exercise: Exercise): number => {
  return exercise.sets.reduce((sum, set) => sum + calculateSetVolume(set.weight, set.reps), 0);
};

/**
 * Get best set from exercise (highest volume)
 */
export const getBestSet = (exercise: Exercise) => {
  if (exercise.sets.length === 0) return null;
  
  return exercise.sets.reduce((best, set) => {
    const currentVolume = calculateSetVolume(set.weight, set.reps);
    const bestVolume = calculateSetVolume(best.weight, best.reps);
    return currentVolume > bestVolume ? set : best;
  });
};

/**
 * Format exercise name
 */
export const formatExerciseName = (name: string): string => {
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
};