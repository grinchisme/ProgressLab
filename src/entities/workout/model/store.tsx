import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Workout, Exercise, Set, WorkoutStats } from './types';
import { STORAGE_KEYS } from '../../../shared/config/constants';

interface WorkoutStore {
  workouts: Workout[];
  currentWorkout: Workout | null;
  addWorkout: (workout: Workout) => void;
  updateWorkout: (workout: Workout) => void;
  removeWorkout: (id: string) => void;
  setCurrentWorkout: (workout: Workout | null) => void;
  editWorkout: (workout: Workout) => void;
  startWorkoutFromTemplate: (templateWorkout: Workout, date?: Date) => void;
  resetWorkout: () => void;
  getWorkoutById: (id: string) => Workout | undefined;
  getWorkoutStats: () => WorkoutStats;
}

const WorkoutContext = createContext<WorkoutStore | undefined>(undefined);

export const useWorkoutStore = () => {
  const context = useContext(WorkoutContext);
  if (!context) {
    throw new Error('useWorkoutStore must be used within WorkoutStoreProvider');
  }
  return context;
};

interface WorkoutStoreProviderProps {
  children: ReactNode;
}

export const WorkoutStoreProvider = ({ children }: WorkoutStoreProviderProps) => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [currentWorkout, setCurrentWorkout] = useState<Workout | null>(null);

  // Load data from localStorage
  useEffect(() => {
    const savedWorkouts = localStorage.getItem(STORAGE_KEYS.WORKOUTS);
    const savedCurrentWorkout = localStorage.getItem(STORAGE_KEYS.CURRENT_WORKOUT);
    
    if (savedWorkouts) {
      const parsed = JSON.parse(savedWorkouts);
      setWorkouts(parsed);
    }
    
    if (savedCurrentWorkout) {
      const parsed = JSON.parse(savedCurrentWorkout);
      setCurrentWorkout({
        ...parsed,
        date: parsed.date,
        startTime: parsed.startTime ? new Date(parsed.startTime) : undefined,
      });
    }
  }, []);

  // Save workouts to localStorage
  useEffect(() => {
    if (workouts.length > 0) {
      localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts));
    }
  }, [workouts]);

  // Save current workout to localStorage
  useEffect(() => {
    if (currentWorkout) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_WORKOUT, JSON.stringify(currentWorkout));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_WORKOUT);
    }
  }, [currentWorkout]);

  const addWorkout = (workout: Workout) => {
    setWorkouts((prev) => [...prev, workout]);
  };

  const updateWorkout = (workout: Workout) => {
    setWorkouts((prev) => prev.map((w) => (w.id === workout.id ? workout : w)));
  };

  const removeWorkout = (id: string) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
    setCurrentWorkout((prev) => (prev?.id === id ? null : prev));
  };

  const editWorkout = (workout: Workout) => {
    setCurrentWorkout({ ...workout });
  };

  const startWorkoutFromTemplate = (templateWorkout: Workout, date?: Date) => {
    const clonedExercises = templateWorkout.exercises.map((exercise) => ({
      id: crypto.randomUUID(),
      name: exercise.name,
      hasWeight: exercise.hasWeight,
      sets: [],
    }));

    setCurrentWorkout({
      ...templateWorkout,
      id: undefined,
      date: (date ?? new Date()).toISOString(),
      exercises: clonedExercises,
      isCompleted: false,
      total_volume: 0,
      totalVolume: 0,
      progress: 0,
      startTime: new Date(),
      endTime: undefined,
      updatedAt: undefined,
    });
  };

  const resetWorkout = () => {
    setCurrentWorkout(null);
  };

  const getWorkoutById = (id: string) => {
    return workouts.find((w) => w.id === id);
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
        removeWorkout,
        setCurrentWorkout,
        editWorkout,
        startWorkoutFromTemplate,
        resetWorkout,
        getWorkoutById,
        getWorkoutStats,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
};
