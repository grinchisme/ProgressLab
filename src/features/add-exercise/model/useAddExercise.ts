import { useState } from 'react';
import { Exercise } from '../../../entities/workout/model/types';
import { useWorkoutStore } from '../../../entities/workout/model/store';
import { useHapticFeedback } from '../../../shared/hooks/useTelegram';
import { formatExerciseName } from '../../../entities/exercise';

export const useAddExercise = () => {
  const { currentWorkout, setCurrentWorkout } = useWorkoutStore();
  const { selection } = useHapticFeedback();

  const addExercise = (name: string, hasWeight: boolean = true) => {
    if (!currentWorkout || !name.trim()) return null;

    const exercise: Exercise = {
      id: Date.now().toString(),
      name: formatExerciseName(name.trim()),
      sets: [],
      hasWeight,
    };

    const updatedWorkout = {
      ...currentWorkout,
      exercises: [...currentWorkout.exercises, exercise],
    };

    setCurrentWorkout(updatedWorkout);
    selection();

    return exercise;
  };

  return { addExercise, canAddExercise: !!currentWorkout };
};
