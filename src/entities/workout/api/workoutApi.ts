import { supabase } from '../../../shared/api/supabaseClient';
import { Exercise, Workout } from '../model/types';

const mapWorkoutFromDb = (workout: any): Workout => ({
  ...workout,
  isCompleted: workout.is_completed ?? workout.isCompleted ?? false,
  progress: workout.progress ?? 0,
  updatedAt: workout.updated_at ?? workout.updatedAt,
  totalVolume: workout.total_volume ?? workout.totalVolume ?? 0,
  total_volume: workout.total_volume ?? workout.totalVolume ?? 0,
});

const normalizeDate = (date: string | Date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const calculateTotalVolume = (exercises: Exercise[]): number => {
  return exercises.reduce((total, exercise) => {
    return total + exercise.sets.reduce((sum, set) => sum + set.weight * set.reps, 0);
  }, 0);
};

export const createWorkout = async (
  userId: number,
  exercises: Exercise[],
  date?: string
) => {
  const total_volume = calculateTotalVolume(exercises);

  console.log("=== SUPABASE INSERT ===");
  console.log("user_id:", userId);
  console.log("date:", normalizeDate(date ?? new Date()));
  console.log("exercises:", exercises);

  const response = await supabase
    .from('workouts')
    .insert({
      user_id: userId,
      date: normalizeDate(date ?? new Date()),
      exercises,
      total_volume,
      is_completed: false,
      progress: 0,
    })
    .select()
    .single<Workout>();

  console.log("SUPABASE INSERT RESPONSE:", response);

  if (response.data) {
    return { ...response, data: mapWorkoutFromDb(response.data) };
  }

  return response;
};

export const getWorkouts = async (userId: number) => {
  const response = await supabase
    .from('workouts')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .returns<Workout[]>();

  if (response.data) {
    return { ...response, data: response.data.map(mapWorkoutFromDb) };
  }

  return response;
};

export const deleteWorkout = async (userId: number, workoutId: string) => {
  return supabase
    .from('workouts')
    .delete()
    .eq('id', workoutId)
    .eq('user_id', userId);
};

export const completeWorkout = async (
  id: string,
  data: {
    totalVolume?: number;
    progress?: number;
    e1rm?: number;
    exercise_e1rm?: Record<string, number>;
  },
) => {
  const updatePayload: Record<string, unknown> = {
    is_completed: true,
    updated_at: new Date().toISOString(),
  };

  if (data.totalVolume !== undefined) {
    updatePayload.total_volume = data.totalVolume;
  }

  if (data.progress !== undefined) {
    updatePayload.progress = data.progress;
  }

  if (data.e1rm !== undefined) {
    updatePayload.e1rm = data.e1rm;
  }

  if (data.exercise_e1rm !== undefined) {
    updatePayload.exercise_e1rm = data.exercise_e1rm;
  }

  console.log("=== SUPABASE COMPLETE UPDATE ===");
  console.log("id:", id);
  console.log("updatePayload:", updatePayload);

  const response = await supabase
    .from('workouts')
    .update(updatePayload)
    .eq('id', id)
    .select()
    .single<Workout>();

  console.log("COMPLETE RESPONSE:", response);

  if (response.data) {
    return { ...response, data: mapWorkoutFromDb(response.data) };
  }

  return response;
};

