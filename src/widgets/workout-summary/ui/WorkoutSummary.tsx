import { motion } from 'motion/react';
import { useTheme } from '../../../shared/hooks/useTheme';
import { Card, CircularProgress } from '../../../shared/ui';
import { Workout } from '../../../entities/workout/model/types';
import { calculateWorkoutE1RM } from '../../../entities/workout/lib/calculateE1RM';

interface WorkoutSummaryProps {
  workout: Workout;
}

export const WorkoutSummary = ({ workout }: WorkoutSummaryProps) => {
  const theme = useTheme();
  
  const totalE1RM = calculateWorkoutE1RM(workout.exercises);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ backgroundColor: theme.bgColor }}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
      >
        <CircularProgress value={100} size={160} />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{ color: theme.textColor }}
        className="text-3xl font-bold mt-8 mb-2"
      >
        Отличная работа!
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        style={{ color: theme.subtitleTextColor }}
        className="text-center mb-8"
      >
        Тренировка завершена
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="w-full max-w-md space-y-4"
      >
        <Card>
          <div className="flex justify-between items-center">
            <span style={{ color: theme.subtitleTextColor }}>Сила</span>
            <span
              style={{ color: theme.textColor }}
              className="text-2xl font-bold"
            >
              {totalE1RM.toFixed(1)}
            </span>
          </div>
        </Card>

        <Card>
          <div className="flex justify-between items-center">
            <span style={{ color: theme.subtitleTextColor }}>Упражнений</span>
            <span
              style={{ color: theme.textColor }}
              className="text-2xl font-bold"
            >
              {workout.exercises.length}
            </span>
          </div>
        </Card>

      </motion.div>
    </motion.div>
  );
};
