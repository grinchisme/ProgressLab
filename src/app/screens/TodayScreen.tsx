import React, { useState } from 'react';
import { Play, Plus, Check, TrendingUp, TrendingDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useWorkout } from '../workout-context';
import { useTelegramTheme } from '../telegram-theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { CircularProgress } from '../components/Progress';
import { Input } from '../components/Input';
import { Exercise, Set } from '../types';

export const TodayScreen: React.FC = () => {
  const { currentWorkout, startWorkout, completeWorkout, addSet, addExercise } = useWorkout();
  const theme = useTelegramTheme();
  const [showCompletion, setShowCompletion] = useState(false);
  const [showAddExercise, setShowAddExercise] = useState(false);

  const handleStartWorkout = () => {
    const workout = {
      id: Date.now().toString(),
      name: 'Тренировка',
      date: new Date(),
      exercises: [],
      isCompleted: false,
    };
    startWorkout(workout);
  };

  const handleCompleteWorkout = () => {
    setShowCompletion(true);
  };

  const handleFinishCompletion = () => {
    completeWorkout();
    setShowCompletion(false);
  };

  if (showCompletion && currentWorkout) {
    return <CompletionScreen workout={currentWorkout} onFinish={handleFinishCompletion} />;
  }

  if (!currentWorkout) {
    return (
      <div className="min-h-screen pb-24" style={{ backgroundColor: theme.bgColor }}>
        <div className="p-4">
          <h1
            style={{ color: theme.textColor }}
            className="text-3xl font-bold mb-6"
          >
            Сегодня
          </h1>
          
          <EmptyState
            icon={<Play size={64} />}
            title="Начните тренировку"
            description="Нажмите кнопку ниже, чтобы начать отслеживать свой прогресс"
            action={
              <Button
                variant="primary"
                size="lg"
                icon={<Play size={20} />}
                onClick={handleStartWorkout}
              >
                Начать тренировку
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32" style={{ backgroundColor: theme.bgColor }}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-6">
          <h1
            style={{ color: theme.textColor }}
            className="text-3xl font-bold"
          >
            Активная тренировка
          </h1>
          <div
            style={{ color: theme.subtitleTextColor }}
            className="text-sm"
          >
            {new Date().toLocaleDateString('ru-RU', { 
              day: 'numeric', 
              month: 'long' 
            })}
          </div>
        </div>

        <div className="space-y-4">
          <AnimatePresence>
            {currentWorkout.exercises.map((exercise, index) => (
              <motion.div
                key={exercise.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
              >
                <ExerciseCard exercise={exercise} onAddSet={addSet} />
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
      </div>

      {currentWorkout.exercises.length > 0 && (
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
            onClick={handleCompleteWorkout}
          >
            Завершить тренировку
          </Button>
        </div>
      )}

      {showAddExercise && (
        <AddExerciseModal
          onClose={() => setShowAddExercise(false)}
          onAdd={(exercise) => {
            addExercise(exercise);
            setShowAddExercise(false);
          }}
        />
      )}
    </div>
  );
};

interface ExerciseCardProps {
  exercise: Exercise;
  onAddSet: (exerciseId: string, set: Set) => void;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({ exercise, onAddSet }) => {
  const theme = useTelegramTheme();
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');

  const handleAddSet = () => {
    if (!weight || !reps) return;

    const newSet: Set = {
      id: Date.now().toString(),
      weight: parseFloat(weight.replace(',', '.')),
      reps: parseInt(reps),
    };

    onAddSet(exercise.id, newSet);
    setWeight('');
    setReps('');
  };

  const calculateProgress = () => {
    if (!exercise.previousBest || exercise.sets.length === 0) return null;

    const currentBest = exercise.sets.reduce((max, set) => {
      const volume = set.weight * set.reps;
      return volume > max ? volume : max;
    }, 0);

    const previousVolume = exercise.previousBest.weight * exercise.previousBest.reps;
    const progress = ((currentBest - previousVolume) / previousVolume) * 100;

    return progress;
  };

  const progress = calculateProgress();

  return (
    <Card>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3
            style={{ color: theme.textColor }}
            className="text-lg font-semibold"
          >
            {exercise.name}
          </h3>
          {exercise.previousBest && (
            <p
              style={{ color: theme.subtitleTextColor }}
              className="text-sm mt-1"
            >
              Лучший: {exercise.previousBest.weight}кг × {exercise.previousBest.reps}
            </p>
          )}
        </div>
        {progress !== null && (
          <div className="flex items-center gap-1">
            {progress > 0 ? (
              <TrendingUp size={16} className="text-green-500" />
            ) : progress < 0 ? (
              <TrendingDown size={16} className="text-red-500" />
            ) : null}
            <span
              style={{
                color: progress > 0 ? '#10b981' : progress < 0 ? '#ef4444' : theme.subtitleTextColor,
              }}
              className="text-sm font-semibold"
            >
              {progress > 0 ? '+' : ''}{progress.toFixed(1)}%
            </span>
          </div>
        )}
      </div>

      {exercise.sets.length > 0 && (
        <div className="space-y-2 mb-4">
          {exercise.sets.map((set, index) => (
            <motion.div
              key={set.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              style={{
                backgroundColor: theme.secondaryBgColor,
                color: theme.textColor,
              }}
              className="flex items-center justify-between p-3 rounded-xl"
            >
              <span className="text-sm font-medium">Подход {index + 1}</span>
              <span className="text-lg font-bold">
                {set.weight}кг × {set.reps}
              </span>
            </motion.div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          type="number"
          placeholder="Вес"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          className="flex-1"
          step="0.1"
          inputMode="decimal"
        />
        <Input
          type="number"
          placeholder="Повторы"
          value={reps}
          onChange={(e) => setReps(e.target.value)}
          className="flex-1"
        />
        <Button
          variant="primary"
          icon={<Plus size={20} />}
          onClick={handleAddSet}
          disabled={!weight || !reps}
        >
          Добавить
        </Button>
      </div>
    </Card>
  );
};

interface AddExerciseModalProps {
  onClose: () => void;
  onAdd: (exercise: Exercise) => void;
}

const AddExerciseModal: React.FC<AddExerciseModalProps> = ({ onClose, onAdd }) => {
  const theme = useTelegramTheme();
  const [name, setName] = useState('');

  const handleAdd = () => {
    if (!name.trim()) return;

    const exercise: Exercise = {
      id: Date.now().toString(),
      name: name.trim(),
      sets: [],
      hasWeight: true,
    };

    onAdd(exercise);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        style={{ backgroundColor: theme.sectionBgColor }}
        className="w-full max-w-lg rounded-t-3xl p-6"
      >
        <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6" />
        
        <h2
          style={{ color: theme.textColor }}
          className="text-xl font-bold mb-4"
        >
          Добавить упражнение
        </h2>

        <Input
          label="Название упражнения"
          placeholder="Например: Жим лежа"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />

        <div className="flex gap-3 mt-6">
          <Button
            variant="secondary"
            fullWidth
            onClick={onClose}
          >
            Отмена
          </Button>
          <Button
            variant="primary"
            fullWidth
            onClick={handleAdd}
            disabled={!name.trim()}
          >
            Добавить
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

interface CompletionScreenProps {
  workout: any;
  onFinish: () => void;
}

const CompletionScreen: React.FC<CompletionScreenProps> = ({ workout, onFinish }) => {
  const theme = useTelegramTheme();

  const totalVolume = workout.exercises.reduce((total: number, exercise: Exercise) => {
    return total + exercise.sets.reduce((sum, set) => sum + set.weight * set.reps, 0);
  }, 0);

  const duration = workout.startTime
    ? Math.round((Date.now() - new Date(workout.startTime).getTime()) / 60000)
    : 0;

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
            <span style={{ color: theme.subtitleTextColor }}>Общий тоннаж</span>
            <span
              style={{ color: theme.textColor }}
              className="text-2xl font-bold"
            >
              {totalVolume.toLocaleString('ru-RU')} кг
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

        <Card>
          <div className="flex justify-between items-center">
            <span style={{ color: theme.subtitleTextColor }}>Время</span>
            <span
              style={{ color: theme.textColor }}
              className="text-2xl font-bold"
            >
              {duration} мин
            </span>
          </div>
        </Card>
      </motion.div>

      <Button
        variant="primary"
        size="lg"
        fullWidth
        onClick={onFinish}
        className="mt-8 max-w-md"
      >
        Завершить
      </Button>
    </motion.div>
  );
};
