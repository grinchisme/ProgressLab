export interface Set {
  id: string;
  weight: number;
  reps: number;
}

export interface Exercise {
  id: string;
  name: string;
  sets: Set[];
  hasWeight: boolean;
  previousBest?: {
    weight: number;
    reps: number;
  };
}

export interface Workout {
  id: string;
  name: string;
  date: Date;
  exercises: Exercise[];
  isCompleted: boolean;
  startTime?: Date;
  endTime?: Date;
  totalVolume?: number;
  progress?: number;
}

export interface WorkoutStats {
  totalWorkouts: number;
  totalVolume: number;
  averageProgress: number;
  bestExercise?: {
    name: string;
    improvement: number;
  };
  duration?: number;
}

export type ViewMode = 'month' | 'list';
export type AnalyticsPeriod = 'week' | 'month' | 'all';
