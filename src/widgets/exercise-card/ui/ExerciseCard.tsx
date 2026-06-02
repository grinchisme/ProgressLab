import { motion } from "motion/react";
import { Edit, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import { useTheme } from "../../../shared/hooks/useTheme";
import { Card } from "../../../shared/ui";
import { Exercise } from "../../../entities/workout/model/types";
import {
  calculateExerciseProgress,
  getProgressColor,
  formatProgress,
} from "../../../entities/progress";
import { AddSetForm } from "../../../features/add-set";
import { COLORS } from "../../../shared/config/constants";
import { useWorkoutStore } from "../../../entities/workout/model/store";
import { useState } from "react";

interface ExerciseCardProps {
  exercise: Exercise;
}

export const ExerciseCard = ({ exercise }: ExerciseCardProps) => {
  const theme = useTheme();
  const { currentWorkout, setCurrentWorkout } = useWorkoutStore();
  const [editSet, setEditSet] = useState<{
    weight: number;
    reps: number;
  } | null>(null);

  const progress = calculateExerciseProgress(exercise);

  const progressColor =
    progress !== null
      ? getProgressColor(progress, {
          success: COLORS.SUCCESS,
          error: COLORS.ERROR,
          neutral: theme.subtitleTextColor,
        })
      : theme.subtitleTextColor;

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
              Лучший: {exercise.previousBest.weight} кг ×{" "}
              {exercise.previousBest.reps}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {progress !== null && (
            <div className="flex items-center gap-1">
              {progress > 0 ? (
                <TrendingUp size={16} style={{ color: progressColor }} />
              ) : progress < 0 ? (
                <TrendingDown size={16} style={{ color: progressColor }} />
              ) : null}

              <span
                style={{ color: progressColor }}
                className="text-sm font-semibold"
              >
                {formatProgress(progress)}
              </span>
            </div>
          )}

          <button
            type="button"
            aria-label="Удалить упражнение"
            onClick={(event) => {
              event.stopPropagation();
              if (!currentWorkout || !exercise.id) return;

              setCurrentWorkout({
                ...currentWorkout,
                exercises: currentWorkout.exercises.filter(
                  (e) => e.id !== exercise.id,
                ),
              });
            }}
            className="size-7 rounded-full border flex items-center justify-center transition-transform transition-colors hover:scale-105 hover:opacity-90 active:scale-95 active:opacity-80"
            style={{
              backgroundColor: theme.secondaryBgColor,
              color: theme.destructiveTextColor,
              borderColor: theme.isDark
                ? "rgba(255, 255, 255, 0.12)"
                : "rgba(0, 0, 0, 0.08)",
            }}
          >
            <Trash2 size={14} />
          </button>
        </div>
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

              <div className="flex items-center gap-3">
                <span className="text-lg font-bold">
                  {set.weight} кг × {set.reps}
                </span>

                {/* Редактировать подход */}
                <button
                  type="button"
                  aria-label="Редактировать подход"
                  onClick={(event) => {
                    event.stopPropagation();
                    if (!currentWorkout || !exercise.id || !set.id) return;

                    setEditSet({
                      weight: set.weight,
                      reps: set.reps,
                    });

                    setCurrentWorkout({
                      ...currentWorkout,
                      exercises: currentWorkout.exercises.map((e) =>
                        e.id === exercise.id
                          ? {
                              ...e,
                              sets: e.sets.filter((s) => s.id !== set.id),
                            }
                          : e,
                      ),
                    });
                  }}
                  className="size-6 rounded-full border flex items-center justify-center transition-transform transition-colors hover:scale-105 hover:opacity-90 active:scale-95 active:opacity-80"
                  style={{
                    backgroundColor: theme.secondaryBgColor,
                    color: theme.textColor,
                    borderColor: theme.isDark
                      ? "rgba(255, 255, 255, 0.12)"
                      : "rgba(0, 0, 0, 0.08)",
                  }}
                >
                  <Edit size={12} />
                </button>

                {/* Удалить подход */}
                <button
                  type="button"
                  aria-label="Удалить подход"
                  onClick={(event) => {
                    event.stopPropagation();
                    if (!currentWorkout || !exercise.id || !set.id) return;

                    setCurrentWorkout({
                      ...currentWorkout,
                      exercises: currentWorkout.exercises.map((e) =>
                        e.id === exercise.id
                          ? {
                              ...e,
                              sets: e.sets.filter((s) => s.id !== set.id),
                            }
                          : e,
                      ),
                    });
                  }}
                  className="size-6 rounded-full border flex items-center justify-center transition-transform transition-colors hover:scale-105 hover:opacity-90 active:scale-95 active:opacity-80"
                  style={{
                    backgroundColor: theme.secondaryBgColor,
                    color: theme.destructiveTextColor,
                    borderColor: theme.isDark
                      ? "rgba(255, 255, 255, 0.12)"
                      : "rgba(0, 0, 0, 0.08)",
                  }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AddSetForm
        exerciseId={exercise.id}
        editSet={editSet}
        onEditApplied={() => setEditSet(null)}
      />
    </Card>
  );
};
