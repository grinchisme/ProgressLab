export const STORAGE_KEYS = {
  WORKOUTS: 'fitness_tracker_workouts',
  CURRENT_WORKOUT: 'fitness_tracker_current_workout',
} as const;

export const ANIMATION = {
  DURATION: {
    FAST: 0.1,
    NORMAL: 0.2,
    SLOW: 0.3,
  },
  SPRING: {
    STIFF: { type: 'spring' as const, stiffness: 300, damping: 25 },
    SMOOTH: { type: 'spring' as const, stiffness: 200, damping: 20 },
  },
} as const;

export const COLORS = {
  SUCCESS: '#10b981',
  ERROR: '#ef4444',
  WARNING: '#f59e0b',
  INFO: '#3b82f6',
} as const;
