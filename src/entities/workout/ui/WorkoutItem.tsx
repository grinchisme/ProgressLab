import { useTheme } from "../../../shared/hooks/useTheme";
import { Workout } from "../model/types";
import { formatWorkoutDate, formatWorkoutTime } from "../lib/utils";
import { Dumbbell, Edit, Trash2 } from "lucide-react";

interface WorkoutItemProps {
  workout: Workout;
  onClick?: () => void;
  onDelete?: () => void;
  onEdit?: (workout: Workout) => void;
}

export const WorkoutItem = ({
  workout,
  onClick,
  onDelete,
  onEdit,
}: WorkoutItemProps) => {
  const theme = useTheme();

  return (
    <div
      onClick={onClick}
      className="relative flex items-start gap-4 p-4 pr-11 rounded-2xl cursor-pointer transition-transform active:scale-98"
      style={{
        backgroundColor: theme.sectionBgColor,
        borderColor: theme.isDark
          ? "rgba(255, 255, 255, 0.1)"
          : "rgba(0, 0, 0, 0.05)",
      }}
    >
      {(onEdit || onDelete) && (
        <div className="absolute top-3 right-3 flex items-center gap-1">
          {onEdit && (
            <button
              type="button"
              aria-label="Редактировать тренировку"
              onClick={(event) => {
                event.stopPropagation();
                onEdit(workout);
              }}
              className="size-7 rounded-full border flex items-center justify-center transition-transform transition-colors hover:scale-105 hover:opacity-90 active:scale-95 active:opacity-80"
              style={{
                backgroundColor: theme.secondaryBgColor,
                color: theme.textColor,
                borderColor: theme.isDark
                  ? "rgba(255, 255, 255, 0.12)"
                  : "rgba(0, 0, 0, 0.08)",
              }}
            >
              <Edit size={14} />
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              aria-label="Удалить тренировку"
              onClick={(event) => {
                event.stopPropagation();
                onDelete();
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
          )}
        </div>
      )}

      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: theme.secondaryBgColor }}
      >
        <Dumbbell size={24} style={{ color: theme.buttonColor }} />
      </div>

      <div className="flex-1">
        <h3 style={{ color: theme.textColor }} className="font-semibold">
          {workout.name}
        </h3>
        <p style={{ color: theme.subtitleTextColor }} className="text-sm">
          {formatWorkoutDate(workout.date)}
          {workout.startTime && ` • ${formatWorkoutTime(workout.startTime)}`}
        </p>

        {workout.exercises?.length ? (
          <div className="mt-3 space-y-3">
            {workout.exercises.map((exercise, index) => (
              <div key={`${exercise.name}-${index}`} className="space-y-1">
                <p className="font-medium" style={{ color: theme.textColor }}>
                  {exercise.name}
                </p>
                <div className="space-y-0.5">
                  {exercise.sets?.map((set, setIndex) => (
                    <p
                      key={`${exercise.name}-${setIndex}`}
                      className="text-sm"
                      style={{ color: theme.subtitleTextColor }}
                    >
                      {set.weight} × {set.reps}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* {workout.totalVolume && (
        <div className="text-right">
          <p style={{ color: theme.textColor }} className="font-bold">
            {workout.totalVolume.toLocaleString("ru-RU")} КГ
          </p>
          <p style={{ color: theme.subtitleTextColor }} className="text-xs">
            Тоннаж
          </p>
        </div>
      )} */}
    </div>
  );
};
