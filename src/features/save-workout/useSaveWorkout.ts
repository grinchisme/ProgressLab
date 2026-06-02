import { useCallback, useState } from 'react';
import { useUserStore } from '../../entities/user';
import { Exercise } from '../../entities/workout/model/types';
import { createWorkout } from '../../entities/workout/api/workoutApi';
import { useWorkoutStore } from '../../entities/workout/model/store';
import { supabase } from '../../shared/api/supabaseClient';
import {
  calculateExerciseE1RMMap,
  calculateWorkoutE1RM,
} from '../../entities/workout/lib/calculateE1RM';

export const useSaveWorkout = () => {
  const telegramId = useUserStore((state) => state.telegramId);
  const { currentWorkout } = useWorkoutStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const isValidUUID = (value: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
      value,
    );

  const saveWorkout = useCallback(
    async (exercises: Exercise[]) => {
      if (telegramId === null) {
        throw new Error('Telegram user is not initialized');
      }

      setIsLoading(true);
      setError(null);

      try {
        console.log("=== saveWorkout CALLED ===");
        console.log("telegramId:", telegramId);
        console.log("currentWorkout:", currentWorkout);
        console.log("currentWorkout.id:", currentWorkout?.id);

        if (currentWorkout?.id && isValidUUID(currentWorkout.id)) {
          console.log("=== UPDATE WORKOUT ===");
          console.log("Updating id:", currentWorkout.id);
          console.log("Exercises payload:", exercises);

          const e1rm = calculateWorkoutE1RM(exercises);
          const exercise_e1rm = calculateExerciseE1RMMap(exercises);

          const response = await supabase
            .from('workouts')
            .update({
              exercises,
              e1rm,
              exercise_e1rm,
              updated_at: new Date().toISOString(),
            })
            .eq('id', currentWorkout.id)
            .eq('user_id', telegramId)
            .select()
            .single();

          console.log("UPDATE RESPONSE:", response);

          if (response.error) {
            throw new Error(response.error.message);
          }

          return response.data;
        }

        console.log("=== INSERT WORKOUT ===");
        console.log("Inserting exercises:", exercises);

        const response = await createWorkout(
          telegramId,
          exercises,
          currentWorkout?.date
        );
        console.log("INSERT RESPONSE:", response);

        if (response.error) {
          throw new Error(response.error.message);
        }
        return response.data;
      } catch (err) {
        console.error("SAVE WORKOUT ERROR:", err);
        const nextError = err instanceof Error ? err : new Error('Failed to save workout');
        setError(nextError);
        throw nextError;
      } finally {
        setIsLoading(false);
      }
    },
    [telegramId, currentWorkout]
  );

  return { saveWorkout, isLoading, error };
};

