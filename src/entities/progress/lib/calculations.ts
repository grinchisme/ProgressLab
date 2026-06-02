import { Exercise } from '../../workout/model/types';

/**
 * Calculate progress for a single exercise
 */
export const calculateExerciseProgress = (exercise: Exercise): number | null => {
  if (!exercise.previousBest || exercise.sets.length === 0) return null;

  const currentBest = exercise.sets.reduce((max, set) => {
    const volume = set.weight * set.reps;
    return volume > max ? volume : max;
  }, 0);

  const previousVolume = exercise.previousBest.weight * exercise.previousBest.reps;

  if (previousVolume === 0) return null;

  return ((currentBest - previousVolume) / previousVolume) * 100;
};

/**
 * Calculate overall workout progress
 */
export const calculateWorkoutProgress = (exercises: Exercise[]): number => {
  const exercisesWithProgress = exercises.filter((e) => e.previousBest);
  if (exercisesWithProgress.length === 0) return 0;

  const totalProgress = exercisesWithProgress.reduce((sum, exercise) => {
    const progress = calculateExerciseProgress(exercise);
    return sum + (progress || 0);
  }, 0);

  return totalProgress / exercisesWithProgress.length;
};

/**
 * Get progress color
 */
export const getProgressColor = (progress: number, colors: { success: string; error: string; neutral: string }): string => {
  if (progress > 0) return colors.success;
  if (progress < 0) return colors.error;
  return colors.neutral;
};

/**
 * Format progress percentage
 */
export const formatProgress = (progress: number): string => {
  const sign = progress > 0 ? '+' : '';
  return `${sign}${progress.toFixed(1)}%`;
};