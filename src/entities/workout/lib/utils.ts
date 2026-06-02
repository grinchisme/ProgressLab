import { Workout } from '../model/types';

/**
 * Calculate total volume (tonnage) for a workout
 */
export const calculateTotalVolume = (workout: Workout): number => {
  return workout.exercises.reduce((total, exercise) => {
    return total + exercise.sets.reduce((sum, set) => sum + set.weight * set.reps, 0);
  }, 0);
};

/**
 * Calculate workout duration in minutes
 */
export const calculateDuration = (workout: Workout): number => {
  if (!workout.startTime || !workout.endTime) return 0;
  return Math.round((workout.endTime.getTime() - workout.startTime.getTime()) / 60000);
};

/**
 * Format workout date
 */
export const formatWorkoutDate = (date: Date | string, locale = 'ru-RU'): string => {
  const normalizedDate = typeof date === 'string' ? new Date(date) : date;

  return normalizedDate.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

/**
 * Format workout time
 */
export const formatWorkoutTime = (date: Date): string => {
  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
};
