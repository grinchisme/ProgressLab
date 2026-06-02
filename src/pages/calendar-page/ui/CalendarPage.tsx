import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Sheet, SheetContent } from "../../../app/components/ui/sheet";
import { Loader } from "../../../app/components/ui/Loader";
import { useTheme } from "../../../shared/hooks/useTheme";
import { useUserStore } from "../../../entities/user";
import { deleteWorkout, getWorkouts } from "../../../entities/workout/api/workoutApi";
import { Workout } from "../../../entities/workout/model/types";
import { WorkoutItem } from "../../../entities/workout/ui/WorkoutItem";
import { EmptyState } from "../../../shared/ui";
import { formatWorkoutDate } from "../../../entities/workout/lib/utils";
import { useWorkoutStore } from "../../../entities/workout";
import { useStartWorkout } from "../../../features/start-workout";
import { ConfirmModal } from "../../../shared/ui/modal/ConfirmModal";

const normalizeDate = (value: Date | string) => {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

interface MonthViewProps {
  workouts: Workout[];
  selectedDate?: Date;
  currentDate: Date;
  onMonthChange: (date: Date) => void;
  onSelectDate: (date: Date) => void;
}

const MonthView = ({
  workouts,
  selectedDate,
  currentDate,
  onMonthChange,
  onSelectDate,
}: MonthViewProps) => {
  const theme = useTheme();

  const workoutMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const workout of workouts) {
      const key = dateKey(normalizeDate(workout.date));
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [workouts]);

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;

    const days: { date: Date; isOutside: boolean }[] = [];

    for (let i = 0; i < startOffset; i++) {
      const day = daysInPrevMonth - startOffset + i + 1;
      days.push({ date: new Date(year, month - 1, day), isOutside: true });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: new Date(year, month, i), isOutside: false });
    }

    const totalCells = 42;
    const remaining = totalCells - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(year, month + 1, i), isOutside: true });
    }

    return days;
  }, [currentDate]);

  const handlePrevMonth = () => {
    const next = new Date(currentDate);
    next.setMonth(next.getMonth() - 1);
    onMonthChange(next);
  };

  const handleNextMonth = () => {
    const next = new Date(currentDate);
    next.setMonth(next.getMonth() + 1);
    onMonthChange(next);
  };

  const monthLabel = currentDate.toLocaleDateString("ru-RU", {
    month: "long",
    year: "numeric",
  });

  const weekDays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  const today = normalizeDate(new Date());

  const getIntensity = (count: number) => {
    if (count === 0) return 0;
    if (count === 1) return 0.1;
    if (count === 2) return 0.2;
    return 0.35;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrevMonth}
          className="size-9 rounded-full flex items-center justify-center transition-transform hover:scale-105"
          style={{
            backgroundColor: theme.secondaryBgColor,
            color: theme.textColor,
          }}
        >
          <ChevronLeft size={18} />
        </button>

        <h2
          className="text-lg font-semibold capitalize"
          style={{ color: theme.textColor }}
        >
          {monthLabel}
        </h2>

        <button
          onClick={handleNextMonth}
          className="size-9 rounded-full flex items-center justify-center transition-transform hover:scale-105"
          style={{
            backgroundColor: theme.secondaryBgColor,
            color: theme.textColor,
          }}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day) => (
          <div
            key={day}
            style={{ color: theme.subtitleTextColor }}
            className="text-center text-xs font-semibold py-1"
          >
            {day}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentDate.getFullYear()}-${currentDate.getMonth()}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-7 gap-2"
        >
          {calendarDays.map(({ date, isOutside }) => {
            const normalized = normalizeDate(date);
            const key = dateKey(normalized);
            const workoutCount = workoutMap.get(key) ?? 0;
            const intensity = getIntensity(workoutCount);
            const isToday = isSameDay(normalized, today);
            const isSelected =
              selectedDate && isSameDay(selectedDate, normalized);

            let background = "transparent";
            if (isSelected) {
              background = theme.accentTextColor;
            } else if (intensity > 0) {
              background = `${theme.accentTextColor}${Math.round(
                intensity * 255,
              )
                .toString(16)
                .padStart(2, "0")}`;
            } else if (isToday) {
              background = theme.secondaryBgColor;
            }

            return (
              <motion.button
                key={date.toISOString()}
                whileTap={{ scale: 0.94 }}
                whileHover={{ scale: 1.05 }}
                onClick={() => onSelectDate(normalized)}
                style={{
                  backgroundColor: background,
                  color: isSelected
                    ? theme.buttonTextColor
                    : workoutCount > 0
                      ? theme.accentTextColor
                      : theme.textColor,
                  borderColor: isToday ? theme.accentTextColor : "transparent",
                  opacity: isOutside ? 0.4 : 1,
                  boxShadow: isSelected
                    ? `0 8px 20px ${theme.accentTextColor}40`
                    : undefined,
                }}
                className="aspect-square rounded-2xl flex items-center justify-center text-sm font-medium border-2 relative transition-all"
              >
                {date.getDate()}

                {workoutCount > 0 && !isSelected && (
                  <div
                    style={{ backgroundColor: theme.accentTextColor }}
                    className="absolute bottom-1 w-1.5 h-1.5 rounded-full"
                  />
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export const CalendarPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const telegramId = useUserStore((state) => state.telegramId);
  const { removeWorkout, setCurrentWorkout, startWorkoutFromTemplate, editWorkout } =
    useWorkoutStore();
  const { startWorkout } = useStartWorkout();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [error, setError] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedDayWorkouts, setSelectedDayWorkouts] = useState<Workout[]>([]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [workoutToDelete, setWorkoutToDelete] = useState<Workout | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [startStep, setStartStep] = useState<
    "idle" | "options" | "templates"
  >("idle");
  const [currentDate, setCurrentDate] = useState(() => new Date());

  const handleSelect = (date: Date) => {
    const normalized = normalizeDate(date);
    setSelectedDate(normalized);
    setStartStep("idle");

    const dayWorkouts = workouts.filter((workout) =>
      isSameDay(normalizeDate(workout.date), normalized),
    );

    setSelectedDayWorkouts(dayWorkouts);
    setIsSheetOpen(true);
  };

  const handleEditWorkout = (workout: Workout) => {
    editWorkout(workout);
    setIsSheetOpen(false);
    setStartStep("idle");
    navigate("/");
  };

  const handleStartNew = () => {
    if (!selectedDate) return;
    const started = startWorkout();
    if (!started) return;

    setCurrentWorkout({
      ...started,
      date: selectedDate.toISOString(),
    });

    setIsSheetOpen(false);
    setStartStep("idle");
    navigate("/");
  };

  const templateWorkouts = useMemo(() => {
    return workouts
      .filter((w) => w.isCompleted)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [workouts]);

  const handleSelectTemplate = (templateWorkout: Workout) => {
    if (!selectedDate) return;
    startWorkoutFromTemplate(templateWorkout, selectedDate);
    setIsSheetOpen(false);
    setStartStep("idle");
    navigate("/");
  };

  const handleDeleteWorkout = async (workoutId: string) => {
    if (telegramId === null) return;

    setWorkouts((prev) => prev.filter((workout) => workout.id !== workoutId));
    setSelectedDayWorkouts((prev) =>
      prev.filter((workout) => workout.id !== workoutId),
    );
    removeWorkout(workoutId);

    const response = await deleteWorkout(telegramId, workoutId);
    if (response.error) {
      setError(response.error.message);
    }
  };

  useEffect(() => {
    if (telegramId === null) return;

    let isMounted = true;

    const loadWorkouts = async () => {
      setIsLoading(true);
      try {
        const response = await getWorkouts(telegramId);
        if (!isMounted) return;

        if (response.error) {
          setError(response.error.message);
          return;
        }

        setWorkouts(response.data ?? []);
        setError("");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadWorkouts();

    return () => {
      isMounted = false;
    };
  }, [telegramId]);

  if (isLoading || isDeleting) {
    return <Loader fullScreen size="lg" />;
  }

  return (
    <div
      className="min-h-screen pb-24 p-4"
      style={{ backgroundColor: theme.bgColor }}
    >
      <h1
        style={{ color: theme.textColor }}
        className="text-3xl font-bold mb-6"
      >
        Календарь
      </h1>

      {error && (
        <div className="text-sm mb-4" style={{ color: theme.destructiveTextColor }}>
          {error}
        </div>
      )}

      {/* {workouts.length === 0 && !error && (
        <div className="text-sm" style={{ color: theme.subtitleTextColor }}>
          История тренировок пока пуста
        </div>
      )} */}

      <MonthView
        workouts={workouts}
        selectedDate={selectedDate}
        currentDate={currentDate}
        onMonthChange={setCurrentDate}
        onSelectDate={handleSelect}
      />

      <Sheet
        open={isSheetOpen}
        onOpenChange={(open) => {
          setIsSheetOpen(open);
          if (!open) {
            setStartStep("idle");
          }
        }}
      >
        <SheetContent side="bottom">
          <div className="space-y-4">
            <h2
              className="text-lg font-semibold"
              style={{ color: theme.textColor }}
            >
              {selectedDate ? formatWorkoutDate(selectedDate) : ""}
            </h2>

            {selectedDayWorkouts.length === 0 ? (
              <div className="space-y-4">
                <EmptyState
                  icon={null}
                  title="Нет тренировок"
                  description="Выберите другую дату или добавьте тренировку"
                />

                {startStep === "idle" && (
                  <button
                    onClick={() => setStartStep("options")}
                    className="w-full py-3 rounded-2xl text-sm font-medium transition-colors"
                    style={{
                      backgroundColor: theme.buttonColor,
                      color: theme.buttonTextColor,
                      opacity: 0.9,
                    }}
                  >
                    Добавить тренировку
                  </button>
                )}

                {startStep === "options" && (
                  <div className="space-y-3">
                    <button
                      onClick={handleStartNew}
                      className="w-full px-4 py-4 rounded-2xl text-left font-medium transition-colors"
                      style={{
                        backgroundColor: theme.sectionBgColor,
                        color: theme.textColor,
                      }}
                    >
                      + Новая тренировка
                    </button>

                    <button
                      onClick={() => setStartStep("templates")}
                      className="w-full px-4 py-4 rounded-2xl text-left font-medium transition-colors"
                      style={{
                        backgroundColor: theme.sectionBgColor,
                        color: theme.textColor,
                      }}
                    >
                      Повторить прошлую
                    </button>
                  </div>
                )}

                {startStep === "templates" && (
                  <div className="space-y-3">
                    {templateWorkouts.length === 0 ? (
                      <div
                        className="text-sm"
                        style={{ color: theme.subtitleTextColor }}
                      >
                        Нет завершенных тренировок
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {templateWorkouts.map((workout) => (
                          <WorkoutItem
                            key={workout.id}
                            workout={workout}
                            onClick={() => handleSelectTemplate(workout)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {selectedDayWorkouts.map((workout) => (
                  <motion.div
                    key={workout.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6, height: 0, marginTop: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <WorkoutItem
                      workout={workout}
                      onDelete={() => setWorkoutToDelete(workout)}
                      onEdit={handleEditWorkout}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <ConfirmModal
        open={!!workoutToDelete}
        title="Удалить тренировку?"
        description="Вы действительно хотите удалить тренировку? Это действие нельзя отменить."
        confirmText="Удалить"
        cancelText="Отмена"
        destructive
        onCancel={() => setWorkoutToDelete(null)}
        onConfirm={async () => {
          if (!workoutToDelete || isDeleting) return;
          setIsDeleting(true);
          try {
            await handleDeleteWorkout(workoutToDelete.id);
          } finally {
            setIsDeleting(false);
            setWorkoutToDelete(null);
          }
        }}
      />
    </div>
  );
};
