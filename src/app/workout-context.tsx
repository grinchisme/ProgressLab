import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Workout, Exercise, Set, WorkoutStats } from './types';

interface WorkoutContextType {
  workouts: Workout[];
  currentWorkout: Workout | null;
  addWorkout: (workout: Workout) => void;
  updateWorkout: (workout: Workout) => void;
  startWorkout: (workout: Workout) => void;
  completeWorkout: () => void;
  addExercise: (exercise: Exercise) => void;
  updateExercise: (exerciseId: string, exercise: Exercise) => void;
  addSet: (exerciseId: string, set: Set) => void;
  getWorkoutStats: () => WorkoutStats;
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

export const useWorkout = () => {
  const context = useContext(WorkoutContext);
  if (!context) {
    throw new Error('useWorkout must be used within WorkoutProvider');
  }
  return context;
};

const STORAGE_KEY = 'fitness_tracker_workouts';
const CURRENT_WORKOUT_KEY = 'fitness_tracker_current_workout';

export const WorkoutProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [currentWorkout, setCurrentWorkout] = useState<Workout | null>(null);

  // Load data from localStorage
  useEffect(() => {
    const savedWorkouts = localStorage.getItem(STORAGE_KEY);
    const savedCurrentWorkout = localStorage.getItem(CURRENT_WORKOUT_KEY);
    
    if (savedWorkouts) {
      const parsed = JSON.parse(savedWorkouts);
      setWorkouts(parsed.map((w: any) => ({ ...w, date: new Date(w.date) })));
    }
    
    if (savedCurrentWorkout) {
      const parsed = JSON.parse(savedCurrentWorkout);
      setCurrentWorkout({
        ...parsed,
        date: new Date(parsed.date),
        startTime: parsed.startTime ? new Date(parsed.startTime) : undefined,
      });
    }
  }, []);

  // Save workouts to localStorage
  useEffect(() => {
    if (workouts.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
    }
  }, [workouts]);

  // Save current workout to localStorage
  useEffect(() => {
    if (currentWorkout) {
      localStorage.setItem(CURRENT_WORKOUT_KEY, JSON.stringify(currentWorkout));
    } else {
      localStorage.removeItem(CURRENT_WORKOUT_KEY);
    }
  }, [currentWorkout]);

  const addWorkout = (workout: Workout) => {
    setWorkouts((prev) => [...prev, workout]);
  };

  const updateWorkout = (workout: Workout) => {
    setWorkouts((prev) => prev.map((w) => (w.id === workout.id ? workout : w)));
  };

  const startWorkout = (workout: Workout) => {
    const startedWorkout = {
      ...workout,
      startTime: new Date(),
      isCompleted: false,
    };
    setCurrentWorkout(startedWorkout);
  };

  const completeWorkout = () => {
    if (!currentWorkout) return;

    const completedWorkout: Workout = {
      ...currentWorkout,
      isCompleted: true,
      endTime: new Date(),
      totalVolume: calculateTotalVolume(currentWorkout),
      progress: calculateProgress(currentWorkout),
    };

    addWorkout(completedWorkout);
    setCurrentWorkout(null);
  };

  const addExercise = (exercise: Exercise) => {
    if (!currentWorkout) return;

    setCurrentWorkout({
      ...currentWorkout,
      exercises: [...currentWorkout.exercises, exercise],
    });
  };

  const updateExercise = (exerciseId: string, exercise: Exercise) => {
    if (!currentWorkout) return;

    setCurrentWorkout({
      ...currentWorkout,
      exercises: currentWorkout.exercises.map((e) =>
        e.id === exerciseId ? exercise : e
      ),
    });
  };

  const addSet = (exerciseId: string, set: Set) => {
    if (!currentWorkout) return;

    setCurrentWorkout({
      ...currentWorkout,
      exercises: currentWorkout.exercises.map((e) =>
        e.id === exerciseId ? { ...e, sets: [...e.sets, set] } : e
      ),
    });
  };

  const calculateTotalVolume = (workout: Workout): number => {
    return workout.exercises.reduce((total, exercise) => {
      return total + exercise.sets.reduce((sum, set) => sum + set.weight * set.reps, 0);
    }, 0);
  };

  const calculateProgress = (workout: Workout): number => {
    const exercisesWithProgress = workout.exercises.filter((e) => e.previousBest);
    if (exercisesWithProgress.length === 0) return 0;

    const totalProgress = exercisesWithProgress.reduce((sum, exercise) => {
      const currentBest = exercise.sets.reduce((max, set) => {
        const volume = set.weight * set.reps;
        return volume > max ? volume : max;
      }, 0);

      const previousVolume = exercise.previousBest
        ? exercise.previousBest.weight * exercise.previousBest.reps
        : 0;

      if (previousVolume === 0) return sum;

      const progress = ((currentBest - previousVolume) / previousVolume) * 100;
      return sum + progress;
    }, 0);

    return totalProgress / exercisesWithProgress.length;
  };

  const getWorkoutStats = (): WorkoutStats => {
    const completedWorkouts = workouts.filter((w) => w.isCompleted);
    
    const totalVolume = completedWorkouts.reduce(
      (sum, w) => sum + (w.totalVolume || 0),
      0
    );

    const averageProgress =
      completedWorkouts.length > 0
        ? completedWorkouts.reduce((sum, w) => sum + (w.progress || 0), 0) /
          completedWorkouts.length
        : 0;

    return {
      totalWorkouts: completedWorkouts.length,
      totalVolume,
      averageProgress,
    };
  };

  return (
    <WorkoutContext.Provider
      value={{
        workouts,
        currentWorkout,
        addWorkout,
        updateWorkout,
        startWorkout,
        completeWorkout,
        addExercise,
        updateExercise,
        addSet,
        getWorkoutStats,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
};
