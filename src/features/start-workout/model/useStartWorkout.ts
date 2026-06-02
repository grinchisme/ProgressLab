import { Workout } from '../../../entities/workout/model/types';
import { useWorkoutStore } from '../../../entities/workout/model/store';
import { useHapticFeedback } from '../../../shared/hooks/useTelegram';
import { useUserStore } from '../../../entities/user';

export const useStartWorkout = () => {
  const { setCurrentWorkout } = useWorkoutStore();
  const { notification } = useHapticFeedback();
  const telegramId = useUserStore((state) => state.telegramId);

  const startWorkout = (name: string = 'Тренировка') => {
    if (telegramId === null) {
      return null;
    }

    const workout: Workout = {
      user_id: telegramId,
      name,
      date: new Date().toISOString(),
      exercises: [],
      total_volume: 0,
      isCompleted: false,
      progress: 0,
      startTime: new Date(),
    };

    setCurrentWorkout(workout);
    notification('success');

    return workout;
  };

  return { startWorkout };
};
