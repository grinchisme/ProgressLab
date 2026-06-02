import { Set } from '../../../entities/workout/model/types';
import { useWorkoutStore } from '../../../entities/workout/model/store';
import { useHapticFeedback } from '../../../shared/hooks/useTelegram';

export const useAddSet = () => {
  const { currentWorkout, setCurrentWorkout } = useWorkoutStore();
  const { impact } = useHapticFeedback();

  const addSet = (exerciseId: string, weight: number, reps: number) => {
    if (!currentWorkout) return null;

    const newSet: Set = {
      id: Date.now().toString(),
      weight,
      reps,
    };

    const updatedWorkout = {
      ...currentWorkout,
      exercises: currentWorkout.exercises.map((e) =>
        e.id === exerciseId ? { ...e, sets: [...e.sets, newSet] } : e
      ),
    };

    setCurrentWorkout(updatedWorkout);
    impact('medium');

    return newSet;
  };

  return { addSet, canAddSet: !!currentWorkout };
};
