import { useWorkoutStore } from '../../../entities/workout/model/store';
import { calculateTotalVolume } from '../../../entities/workout/lib/utils';
import { calculateWorkoutProgress } from '../../../entities/progress';
import { completeWorkout } from '../../../entities/workout/api/workoutApi';
import { useHapticFeedback } from '../../../shared/hooks/useTelegram';

export const useFinishWorkout = () => {
  const { currentWorkout, addWorkout, resetWorkout } = useWorkoutStore();
  const { notification } = useHapticFeedback();

  const finishWorkout = () => {
    if (!currentWorkout) return null;

    const totalVolume = calculateTotalVolume(currentWorkout);
    const progress = calculateWorkoutProgress(currentWorkout.exercises);

    const completedWorkout = {
      ...currentWorkout,
      isCompleted: true,
      endTime: new Date(),
      totalVolume,
      total_volume: totalVolume,
      progress,
    };

    addWorkout(completedWorkout);
    resetWorkout();
    notification('success');

    void completeWorkout(currentWorkout.id, { totalVolume, progress });

    return completedWorkout;
  };

  return { finishWorkout, canFinish: !!currentWorkout };
};
