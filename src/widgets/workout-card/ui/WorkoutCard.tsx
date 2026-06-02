import { Check, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useTheme } from '../../../shared/hooks/useTheme';
import { Button } from '../../../shared/ui';
import { Workout } from '../../../entities/workout/model/types';
import { ExerciseCard } from '../../exercise-card';
import { AddExerciseModal } from '../../../features/add-exercise';
import { useFinishWorkout } from '../../../features/finish-workout';

interface WorkoutCardProps {
  workout: Workout;
  onComplete?: () => void;
}

export const WorkoutCard = ({ workout, onComplete }: WorkoutCardProps) => {
  const theme = useTheme();
  const { finishWorkout } = useFinishWorkout();
  const [showAddExercise, setShowAddExercise] = useState(false);

  const handleComplete = () => {
    finishWorkout();
    onComplete?.();
  };

  return (
    <>
      <div className="space-y-4">
        <AnimatePresence>
          {workout.exercises.map((exercise, index) => (
            <motion.div
              key={exercise.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
            >
              <ExerciseCard exercise={exercise} />
            </motion.div>
          ))}
        </AnimatePresence>

        <Button
          variant="secondary"
          fullWidth
          icon={<Plus size={20} />}
          onClick={() => setShowAddExercise(true)}
        >
          Добавить упражнение
        </Button>
      </div>

      {workout.exercises.length > 0 && (
        <div
          className="fixed bottom-20 left-0 right-0 p-4"
          style={{
            background: `linear-gradient(to top, ${theme.bgColor} 80%, transparent)`,
          }}
        >
          <Button
            variant="primary"
            size="lg"
            fullWidth
            icon={<Check size={20} />}
            onClick={handleComplete}
          >
            Завершить тренировку
          </Button>
        </div>
      )}

      <AddExerciseModal
        isOpen={showAddExercise}
        onClose={() => setShowAddExercise(false)}
      />
    </>
  );
};
