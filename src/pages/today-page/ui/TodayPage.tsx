import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, X } from "lucide-react";
import { useTheme } from "../../../shared/hooks/useTheme";
import { useWorkoutStore } from "../../../entities/workout/model/store";
import { WorkoutCard } from "../../../widgets/workout-card";
import { WorkoutSummary } from "../../../widgets/workout-summary";
import { useSaveWorkout } from "../../../features/save-workout/useSaveWorkout";
import { Workout } from "../../../entities/workout/model/types";
import { Button } from "../../../shared/ui";
import { Sheet, SheetContent } from "../../../app/components/ui/sheet";
import { Loader } from "../../../app/components/ui/Loader";
import { getWorkouts, completeWorkout } from "../../../entities/workout/api/workoutApi";
import { useUserStore } from "../../../entities/user";
import { useStartWorkout } from "../../../features/start-workout";
import { Card } from "../../../shared/ui/card/Card";
import {
  calculateExerciseE1RMMap,
  calculateWorkoutE1RM,
} from "../../../entities/workout/lib/calculateE1RM";
import { calculateWorkoutProgress } from "../../../entities/progress";
import { ConfirmModal } from "../../../shared/ui/modal/ConfirmModal";

export const TodayPage = () => {
  const theme = useTheme();
  const { currentWorkout, resetWorkout, startWorkoutFromTemplate } =
    useWorkoutStore();
  const { saveWorkout, isLoading, error } = useSaveWorkout();
  const { startWorkout } = useStartWorkout();
  const telegramId = useUserStore((state) => state.telegramId);

  const [showSummary, setShowSummary] = useState(false);
  const [completedWorkout, setCompletedWorkout] = useState<Workout | null>(
    null,
  );
  const [successMessage, setSuccessMessage] = useState("");
  const [isStartSheetOpen, setIsStartSheetOpen] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [startStep, setStartStep] = useState<"options" | "templates">(
    "options",
  );
  const [templateWorkouts, setTemplateWorkouts] = useState<Workout[]>([]);
  const [isTemplatesLoading, setIsTemplatesLoading] = useState(false);
  const [templatesError, setTemplatesError] = useState("");

  const handleComplete = async () => {
    if (!currentWorkout || isLoading) return;
    setCompletedWorkout(currentWorkout);
    const result = await handleSave();
    if (result?.ok) {
      setShowSummary(true);
    } else {
      setCompletedWorkout(null);
    }
  };

  const handleFinishSummary = () => {
    setShowSummary(false);
    setCompletedWorkout(null);
    resetWorkout();
  };

  const handleOpenStartSheet = () => {
    setStartStep("options");
    setIsStartSheetOpen(true);
  };

  const handleStartNew = () => {
    startWorkout();
    setIsStartSheetOpen(false);
  };

  const handleLoadTemplates = async () => {
    if (isTemplatesLoading) return;
    setStartStep("templates");
    setTemplatesError("");

    if (telegramId === null) {
      setTemplatesError("Telegram user is not initialized");
      return;
    }

    setIsTemplatesLoading(true);

    const res = await getWorkouts(telegramId);
    if (res.error) {
      setTemplatesError(res.error.message);
      setTemplateWorkouts([]);
      setIsTemplatesLoading(false);
      return;
    }

    const completed = (res.data ?? [])
      .filter((w) => w.isCompleted)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    setTemplateWorkouts(completed);
    setIsTemplatesLoading(false);
  };

  const handleSelectTemplate = (templateWorkout: Workout) => {
    startWorkoutFromTemplate(templateWorkout);
    setIsStartSheetOpen(false);
  };

  const handleSave = async () => {
    if (!currentWorkout) return { ok: false };
    setSuccessMessage("");

    try {
      console.log("=== HANDLE SAVE START ===");
      console.log("currentWorkout:", currentWorkout);
      console.log("currentWorkout.id:", currentWorkout?.id);
      console.log("exercises:", currentWorkout?.exercises);

      const createdWorkout = await saveWorkout(currentWorkout.exercises);
      console.log("createdWorkout:", createdWorkout);

      const progress = calculateWorkoutProgress(currentWorkout.exercises);
      const workoutE1RM = calculateWorkoutE1RM(currentWorkout.exercises);
      const exerciseE1RMMap = calculateExerciseE1RMMap(
        currentWorkout.exercises,
      );

      if (createdWorkout?.id) {
        console.log("Calling completeWorkout with id:", createdWorkout?.id);
        console.log("progress:", progress);
        console.log("workoutE1RM:", workoutE1RM);
        console.log("exerciseE1RMMap:", exerciseE1RMMap);

        const response = await completeWorkout(createdWorkout.id, {
          progress,
          e1rm: workoutE1RM,
          exercise_e1rm: exerciseE1RMMap,
        });

        if (response.error) {
          throw new Error(response.error.message);
        }
      }

      resetWorkout();
      setSuccessMessage("Тренировка сохранена");
      return { ok: true };
    } catch (error) {
      console.error("HANDLE SAVE ERROR:", error);
      setSuccessMessage("");
      return { ok: false };
    }
  };

  // ===============================
  // COMPLETION SCREEN
  // ===============================
  if (isLoading) {
    return <Loader fullScreen size="lg" />;
  }

  if (showSummary && completedWorkout) {
    return (
      <div
        className="min-h-screen pb-24"
        style={{ backgroundColor: theme.bgColor }}
      >
        <WorkoutSummary workout={completedWorkout} />

        <div className="fixed bottom-24 left-0 right-0 px-4">
          <button
            onClick={handleFinishSummary}
            className="w-full py-4 rounded-2xl text-lg font-semibold"
            style={{
              backgroundColor: theme.buttonColor,
              color: theme.buttonTextColor,
              boxShadow: `0 10px 40px ${theme.buttonColor}50`,
            }}
          >
            Завершить
          </button>
        </div>
      </div>
    );
  }

  // ===============================
  // EMPTY STATE (PREMIUM)
  // ===============================
  if (!currentWorkout) {
    return (
      <div
        className="min-h-screen pb-24 flex flex-col"
        style={{ backgroundColor: theme.bgColor }}
      >
        <div className="p-4">
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold mb-8"
            style={{ color: theme.textColor }}
          >
            Сегодня
          </motion.h1>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col items-center justify-center flex-1 px-6 text-center"
        >
          <div
            className="w-28 h-28 rounded-3xl flex items-center justify-center mb-8"
            style={{
              backgroundColor: theme.secondaryBgColor,
              color: theme.accentTextColor,
              boxShadow: `0 10px 40px ${theme.accentTextColor}20`,
            }}
          >
            <Play size={48} />
          </div>

          <h2
            className="text-xl font-semibold mb-3"
            style={{ color: theme.textColor }}
          >
            Начните тренировку
          </h2>

          <p
            className="text-sm mb-8"
            style={{ color: theme.subtitleTextColor }}
          >
            Отслеживайте прогресс и становитесь сильнее
          </p>

          <div className="w-full">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              icon={<Play size={20} />}
              onClick={handleOpenStartSheet}
              style={{
                backgroundColor: theme.buttonColor,
                color: theme.buttonTextColor,
                boxShadow: `0 10px 40px ${theme.buttonColor}40`,
                borderRadius: "1rem",
              }}
            >
              Начать тренировку
            </Button>
          </div>
        </motion.div>

        <Sheet open={isStartSheetOpen} onOpenChange={setIsStartSheetOpen}>
          <SheetContent side="bottom">
            <div className="space-y-4">
              <div>
                <h2
                  className="text-lg font-semibold"
                  style={{ color: theme.textColor }}
                >
                  {startStep === "options"
                    ? "Начать тренировку"
                    : "Выберите тренировку"}
                </h2>
                <p
                  className="text-sm"
                  style={{ color: theme.subtitleTextColor }}
                >
                  {startStep === "options"
                    ? "Откройте новую или повторите прошлую"
                    : "Данные будут скопированы в текущую тренировку"}
                </p>
              </div>

              <AnimatePresence mode="wait">
                {startStep === "options" ? (
                  <motion.div
                    key="start-options"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-3"
                  >
                    <button
                      onClick={handleStartNew}
                      className="w-full px-4 py-4 rounded-2xl text-left font-medium transition-colors"
                      style={{
                        backgroundColor: theme.sectionBgColor,
                        color: theme.textColor,
                      }}
                    >
                      ➕ Новая тренировка
                    </button>

                    <button
                      onClick={handleLoadTemplates}
                      disabled={isTemplatesLoading}
                      className="w-full px-4 py-4 rounded-2xl text-left font-medium transition-colors"
                      style={{
                        backgroundColor: theme.sectionBgColor,
                        color: theme.textColor,
                        opacity: isTemplatesLoading ? 0.7 : 1,
                      }}
                    >
                      📅 Повторить прошлую
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="start-templates"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-3"
                  >
                    {isTemplatesLoading ? (
                      <div
                        className="text-sm"
                        style={{ color: theme.subtitleTextColor }}
                      >
                        Загрузка...
                      </div>
                    ) : templatesError ? (
                      <div
                        className="text-sm"
                        style={{ color: theme.destructiveTextColor }}
                      >
                        {templatesError}
                      </div>
                    ) : templateWorkouts.length === 0 ? (
                      <div
                        className="text-sm"
                        style={{ color: theme.subtitleTextColor }}
                      >
                        Нет завершенных тренировок
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {templateWorkouts.map((workout) => (
                          <Card key={workout.id}>
                            <button
                              onClick={() => handleSelectTemplate(workout)}
                              className="w-full text-left"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <div
                                    className="font-medium"
                                    style={{ color: theme.textColor }}
                                  >
                                    {new Date(workout.date).toLocaleDateString(
                                      "ru-RU",
                                      {
                                        day: "numeric",
                                        month: "long",
                                        weekday: "long",
                                      },
                                    )}
                                  </div>
                                  <div
                                    className="text-sm"
                                    style={{ color: theme.subtitleTextColor }}
                                  >
                                    {workout.exercises.length} упр. (
                                    {workout.exercises
                                      .slice(0, 3)
                                      .map((exercise) => exercise.name)
                                      .join(", ")}
                                    {workout.exercises.length > 3 ? "..." : ""})
                                  </div>
                                </div>
                                {workout.totalVolume ? (
                                  <div
                                    className="text-sm font-semibold"
                                    style={{ color: theme.textColor }}
                                  >
                                    {workout.totalVolume.toLocaleString(
                                      "ru-RU",
                                    )}{" "}
                                    кг
                                  </div>
                                ) : null}
                              </div>
                            </button>
                          </Card>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    );
  }

  // ===============================
  // ACTIVE WORKOUT
  // ===============================
  return (
    <div
      className="min-h-screen pb-32"
      style={{ backgroundColor: theme.bgColor }}
    >
      <div className="p-4">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <h1 className="text-3xl font-bold" style={{ color: theme.textColor }}>
            Активная тренировка
          </h1>

          <div className="flex items-center gap-2">
            <span
              className="text-sm"
              style={{ color: theme.subtitleTextColor }}
            >
              {new Date(currentWorkout?.date ?? new Date()).toLocaleDateString(
                "ru-RU",
                {
                  day: "numeric",
                  month: "long",
                },
              )}
            </span>
            <button
              type="button"
              aria-label="Выйти из тренировки"
              onClick={() => setShowExitModal(true)}
              className="size-8 rounded-full border flex items-center justify-center transition-transform transition-colors hover:scale-105 active:scale-95"
              style={{
                backgroundColor: theme.secondaryBgColor,
                color: theme.textColor,
                borderColor: theme.secondaryBgColor,
              }}
            >
              <X size={16} />
            </button>
          </div>
        </motion.div>

        <WorkoutCard workout={currentWorkout} onComplete={handleComplete} />

        <div className="mt-8 space-y-3">
          {successMessage && (
            <div
              className="text-sm text-center"
              style={{ color: theme.subtitleTextColor }}
            >
              {successMessage}
            </div>
          )}

          {error && (
            <div
              className="text-sm text-center"
              style={{ color: theme.destructiveTextColor }}
            >
              {error.message}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={showExitModal}
        title="Покинуть тренировку?"
        description="Данные тренировки не сохранятся."
        confirmText="Да"
        cancelText="Нет"
        destructive
        onConfirm={() => {
          resetWorkout();
          setShowExitModal(false);
        }}
        onCancel={() => setShowExitModal(false)}
      />
    </div>
  );
};

