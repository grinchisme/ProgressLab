export interface ExerciseSet {
  weight: number;
  reps: number;
  id?: string;
}

export interface Set extends ExerciseSet {}

export interface Exercise {
  name: string;
  sets: ExerciseSet[];
  id?: string;
  hasWeight?: boolean;
  previousBest?: {
    weight: number;
    reps: number;
  };
}

export interface Workout {
  id?: string;
  user_id: number;
  date: string;
  exercises: Exercise[];
  total_volume: number;
  name?: string;
  isCompleted: boolean;
  startTime?: Date;
  endTime?: Date;
  totalVolume?: number;
  progress: number;
  updatedAt?: string;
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
