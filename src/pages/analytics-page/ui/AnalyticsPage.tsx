import { useEffect, useMemo, useState } from "react";
import { TrendingUp, Dumbbell } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { motion } from "motion/react";
import { useTheme } from "../../../shared/hooks/useTheme";
import { useUserStore } from "../../../entities/user/model/store";
import { getWorkouts } from "../../../entities/workout/api/workoutApi";
import { Workout } from "../../../entities/workout/model/types";
import { Card } from "../../../shared/ui/card/Card";
import { EmptyState } from "../../../shared/ui";
import { Loader } from "../../../app/components/ui/Loader";
import { resolveMuscleGroup } from "../../../entities/exercise/lib/resolveMuscleGroup";
import { calculateExerciseProgressAvg } from "../../../entities/workout/lib/progress";

type Period = "week" | "month" | "all";

export const AnalyticsPage = () => {
  const theme = useTheme();
  const telegramId = useUserStore((s) => s.telegramId);

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [period, setPeriod] = useState<Period>("month");
  const [selectedExercise, setSelectedExercise] = useState("");
  const [isExerciseListOpen, setIsExerciseListOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!telegramId) return;

    const load = async () => {
      setIsLoading(true);
      try {
        const res = await getWorkouts(telegramId);
        if (!res.error) {
          setWorkouts(res.data ?? []);
        }
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [telegramId]);

  const completedWorkouts = useMemo(
    () => workouts.filter((w) => w.isCompleted),
    [workouts],
  );

  const filteredWorkouts = useMemo(() => {
    const completed = workouts.filter((w) => w.isCompleted);
    if (period === "all") return completed;

    const now = new Date();

    if (period === "week") {
      const day = now.getDay();
      const diffToMonday = (day === 0 ? -6 : 1) - day;

      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() + diffToMonday);
      startOfWeek.setHours(0, 0, 0, 0);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      const startDay = startOfWeek.toISOString().split("T")[0];
      const endDay = endOfWeek.toISOString().split("T")[0];

      return completed.filter((w) => {
        const workoutDate = new Date(w.date);
        workoutDate.setHours(0, 0, 0, 0);
        const workoutDay = workoutDate.toISOString().split("T")[0];
        return workoutDay >= startDay && workoutDay <= endDay;
      });
    }

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    startOfMonth.setHours(0, 0, 0, 0);

    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);

    const startDay = startOfMonth.toISOString().split("T")[0];
    const endDay = endOfMonth.toISOString().split("T")[0];

    return completed.filter((w) => {
      const workoutDate = new Date(w.date);
      workoutDate.setHours(0, 0, 0, 0);
      const workoutDay = workoutDate.toISOString().split("T")[0];
      return workoutDay >= startDay && workoutDay <= endDay;
    });
  }, [period, workouts]);

  // useEffect(() => {
  //   if (filteredWorkouts.length === 0) return;

  //   console.log("===== АНАЛИЗ КЛАССИФИКАЦИИ УПРАЖНЕНИЙ =====");

  //   filteredWorkouts.forEach((workout, wIndex) => {
  //     console.log(`\nТренировка ${wIndex + 1} (${workout.date})`);

  //     workout.exercises.forEach((ex) => {
  //       const group = resolveMuscleGroup(ex.name);

  //       console.log(`Упражнение: "${ex.name}" → Группа: ${group}`);
  //     });
  //   });

  //   console.log("=============================================");
  // }, [filteredWorkouts]);

  const volumeData = useMemo(() => {
    return filteredWorkouts
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map((w) => ({
        date: new Date(w.date).toLocaleDateString("ru-RU", {
          day: "numeric",
          month: "short",
        }),
        volume: w.e1rm ?? 0,
      }));
  }, [filteredWorkouts]);

  const exerciseOptions = useMemo(() => {
    const map = new Map<string, string>();
    filteredWorkouts.forEach((workout) => {
      const exerciseE1rm = (
        workout as Workout & { exercise_e1rm?: Record<string, number> }
      ).exercise_e1rm;
      if (!exerciseE1rm) return;
      Object.keys(exerciseE1rm).forEach((key) => {
        if (!map.has(key)) {
          map.set(key, key);
        }
      });
    });

    return Array.from(map.keys());
  }, [filteredWorkouts]);

  useEffect(() => {
    if (exerciseOptions.length === 0) {
      setSelectedExercise("");
      setIsExerciseListOpen(false);
      return;
    }

    if (!exerciseOptions.includes(selectedExercise)) {
      setSelectedExercise(exerciseOptions[0]);
    }
  }, [exerciseOptions, selectedExercise]);

  const exerciseE1RMData = useMemo(() => {
    if (!selectedExercise) return [];

    return filteredWorkouts
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map((w) => {
        const exerciseE1rm = (
          w as Workout & { exercise_e1rm?: Record<string, number> }
        ).exercise_e1rm;
        const value = exerciseE1rm?.[selectedExercise];
        if (value === undefined || value === null) return null;

        return {
          date: new Date(w.date).toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "short",
          }),
          value,
        };
      })
      .filter((item): item is { date: string; value: number } => item !== null);
  }, [filteredWorkouts, selectedExercise]);

  const muscleGroupData = useMemo(() => {
    const map = new Map<string, number>();

    filteredWorkouts.forEach((workout) => {
      workout.exercises.forEach((ex) => {
        const group = resolveMuscleGroup(ex.name);

        // 1 балл за упражнение
        map.set(group, (map.get(group) ?? 0) + 1);
      });
    });

    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredWorkouts]);

  const muscleTotal = useMemo(
    () => muscleGroupData.reduce((sum, item) => sum + item.value, 0),
    [muscleGroupData],
  );

  const palette = [
    theme.accentTextColor,
    "#10b981",
    "#6366f1",
    "#f59e0b",
    "#ef4444",
    "#06b6d4",
  ];

  const exerciseStats = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        count: number;
        totalE1RM: number;
        firstE1RM?: number;
        lastE1RM?: number;
      }
    >();

    const orderedWorkouts = [...filteredWorkouts].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    orderedWorkouts.forEach((workout) => {
      const exerciseE1rm = (
        workout as Workout & {
          exercise_e1rm?: Record<string, number>;
        }
      ).exercise_e1rm;

      workout.exercises.forEach((ex) => {
        const key = ex.name.trim().toLowerCase();
        const e1rmValue = exerciseE1rm?.[key];
        if (e1rmValue === undefined) return;

        const existing = map.get(key) ?? {
          name: ex.name,
          count: 0,
          totalE1RM: 0,
          firstE1RM: undefined,
          lastE1RM: undefined,
        };

        map.set(key, {
          name: existing.name,
          count: existing.count + 1,
          totalE1RM: existing.totalE1RM + e1rmValue,
          firstE1RM:
            existing.firstE1RM === undefined ? e1rmValue : existing.firstE1RM,
          lastE1RM: e1rmValue,
        });
      });
    });

    return Array.from(map.entries())
      .map(([_, data]) => {
        const hasDelta =
          data.firstE1RM !== undefined &&
          data.lastE1RM !== undefined &&
          data.count >= 2 &&
          data.firstE1RM !== 0;
        const changePercent = hasDelta
          ? ((data.lastE1RM - data.firstE1RM) / data.firstE1RM) * 100
          : null;

        return { ...data, changePercent };
      })
      .sort((a, b) => b.count - a.count);
  }, [filteredWorkouts]);

  const totalStats = useMemo(() => {
    const totalE1RM = filteredWorkouts.reduce(
      (sum, w) => sum + (w.e1rm ?? 0),
      0,
    );

    const avgProgress = calculateExerciseProgressAvg(filteredWorkouts);

    return {
      workouts: filteredWorkouts.length,
      totalE1RM,
      avgProgress,
    };
  }, [filteredWorkouts]);

  if (isLoading) {
    return <Loader fullScreen size="lg" />;
  }

  if (completedWorkouts.length === 0) {
    return (
      <div
        className="min-h-screen pb-24 p-4"
        style={{ backgroundColor: theme.bgColor }}
      >
        <h1
          style={{ color: theme.textColor }}
          className="text-3xl font-bold mb-6"
        >
          Аналитика
        </h1>

        <EmptyState
          icon={<TrendingUp size={48} />}
          title="Нет данных"
          description="Завершите несколько тренировок, чтобы увидеть аналитику"
        />
      </div>
    );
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
        Аналитика
      </h1>

      {/* PERIOD SWITCH */}
      <div
        style={{ backgroundColor: theme.secondaryBgColor }}
        className="flex rounded-xl p-1 mb-6"
      >
        {(["week", "month", "all"] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            style={{
              backgroundColor:
                period === p ? theme.accentTextColor : "transparent",
              color: period === p ? theme.buttonTextColor : theme.textColor,
            }}
            className="flex-1 px-4 py-2 rounded-lg font-medium transition-colors"
          >
            {p === "week" ? "Неделя" : p === "month" ? "Месяц" : "Всё время"}
          </button>
        ))}
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <Card>
          <div
            style={{ color: theme.subtitleTextColor }}
            className="text-xs mb-1"
          >
            Тренировки
          </div>
          <div
            style={{ color: theme.textColor }}
            className="text-2xl font-bold"
          >
            {totalStats.workouts}
          </div>
        </Card>

        <Card>
          <div
            style={{ color: theme.subtitleTextColor }}
            className="text-xs mb-1"
          >
            Сила
          </div>
          <div
            style={{ color: theme.textColor }}
            className="text-2xl font-bold"
          >
            {Math.round(totalStats.totalE1RM)}
          </div>
        </Card>

        <Card>
          <div
            style={{ color: theme.subtitleTextColor }}
            className="text-xs mb-1"
          >
            Прогресс
          </div>
          <div
            style={{
              color:
                totalStats.avgProgress > 0
                  ? "#10b981"
                  : totalStats.avgProgress < 0
                    ? "#ef4444"
                    : theme.textColor,
            }}
            className="text-2xl font-bold"
          >
            {totalStats.avgProgress > 0 ? "+" : ""}
            {totalStats.avgProgress.toFixed(1)}%
          </div>
        </Card>
      </div>

      {/* LINE CHART */}
      <Card className="mb-6 p-4">
        <h2
          style={{ color: theme.textColor }}
          className="text-lg font-semibold mb-4"
        >
          Объем тренировок
        </h2>

        {volumeData.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={volumeData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={theme.isDark ? "#ffffff20" : "#00000010"}
              />
              <XAxis
                dataKey="date"
                stroke={theme.subtitleTextColor}
                style={{ fontSize: 12 }}
              />
              <YAxis
                stroke={theme.subtitleTextColor}
                style={{ fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme.sectionBgColor,
                  border: "none",
                  borderRadius: 12,
                  color: theme.textColor,
                }}
                formatter={(value: number) => Math.round(value)}
                labelFormatter={(label) =>
                  label === "volume" ? "Сила" : label
                }
              />
              <Line
                type="monotone"
                dataKey="volume"
                stroke={theme.accentTextColor}
                strokeWidth={3}
                dot={{ fill: theme.accentTextColor, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div
            style={{ color: theme.subtitleTextColor }}
            className="text-center py-8 text-sm"
          >
            Недостаточно данных
          </div>
        )}
      </Card>

      {/* EXERCISE E1RM CHART */}
      <Card className="mb-6 p-4">
        <div className="flex items-center justify-between mb-4 gap-3">
          <h2
            style={{ color: theme.textColor }}
            className="text-lg font-semibold"
          >
            E1RM по упражнению
          </h2>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsExerciseListOpen((prev) => !prev)}
              className="text-sm rounded-lg px-3 py-2 min-w-[160px] text-left transition-colors"
              style={{
                backgroundColor: theme.secondaryBgColor,
                color: theme.textColor,
              }}
            >
              {selectedExercise || "Выберите упражнение"}
            </button>

            {isExerciseListOpen && (
              <div
                className="absolute right-0 mt-2 w-60 max-h-56 overflow-auto rounded-xl shadow-lg z-10"
                style={{
                  backgroundColor: theme.sectionBgColor,
                  border: theme.isDark
                    ? "1px solid rgba(255, 255, 255, 0.08)"
                    : "1px solid rgba(0, 0, 0, 0.06)",
                }}
              >
                {exerciseOptions.length === 0 ? (
                  <div
                    className="px-3 py-2 text-sm"
                    style={{ color: theme.subtitleTextColor }}
                  >
                    Нет упражнений
                  </div>
                ) : (
                  exerciseOptions.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        setSelectedExercise(name);
                        setIsExerciseListOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-sm transition-colors"
                      style={{
                        color: theme.textColor,
                        backgroundColor:
                          selectedExercise === name
                            ? theme.secondaryBgColor
                            : "transparent",
                      }}
                    >
                      {name}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {exerciseE1RMData.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={exerciseE1RMData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={theme.isDark ? "#ffffff20" : "#00000010"}
              />
              <XAxis
                dataKey="date"
                stroke={theme.subtitleTextColor}
                style={{ fontSize: 12 }}
              />
              <YAxis
                stroke={theme.subtitleTextColor}
                style={{ fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme.sectionBgColor,
                  border: "none",
                  borderRadius: 12,
                  color: theme.textColor,
                }}
                formatter={(value: number) => Math.round(value)}
                labelFormatter={(label) =>
                  label === "volume" ? "Сила" : label
                }
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={theme.accentTextColor}
                strokeWidth={3}
                dot={{ fill: theme.accentTextColor, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div
            style={{ color: theme.subtitleTextColor }}
            className="text-center py-8 text-sm"
          >
            Недостаточно данных
          </div>
        )}
      </Card>

      <Card className="mb-6 p-4">
        <h2
          style={{ color: theme.textColor }}
          className="text-lg font-semibold mb-4"
        >
          Баланс мышечных групп
        </h2>

        {muscleGroupData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={muscleGroupData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {muscleGroupData.map((item, index) => (
                    <Cell
                      key={item.name}
                      fill={palette[index % palette.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme.sectionBgColor,
                    border: "none",
                    borderRadius: 12,
                    color: theme.textColor,
                  }}
                  formatter={(value: number) => Math.round(value)}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="mt-4 space-y-2">
              {muscleGroupData.map((item, index) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full"
                      style={{
                        backgroundColor: palette[index % palette.length],
                      }}
                    />
                    <span style={{ color: theme.textColor }}>{item.name}</span>
                  </div>
                  <span style={{ color: theme.subtitleTextColor }}>
                    {muscleTotal > 0
                      ? ((item.value / muscleTotal) * 100).toFixed(0)
                      : 0}
                    %
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div
            style={{ color: theme.subtitleTextColor }}
            className="text-center py-8 text-sm"
          >
            Недостаточно данных
          </div>
        )}
      </Card>

      {/* TOP EXERCISES */}
      <Card className="p-4">
        <h2
          style={{ color: theme.textColor }}
          className="text-lg font-semibold mb-4"
        >
          Популярные упражнения
        </h2>

        {exerciseStats.length > 0 ? (
          <div className="space-y-3">
            {exerciseStats.slice(0, 5).map((ex) => (
              <div
                key={ex.name}
                style={{
                  backgroundColor: theme.secondaryBgColor,
                }}
                className="flex items-center justify-between p-3 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div
                    style={{
                      backgroundColor: theme.accentTextColor + "20",
                      color: theme.accentTextColor,
                    }}
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                  >
                    <Dumbbell size={18} />
                  </div>
                  <div>
                    <div
                      style={{ color: theme.textColor }}
                      className="font-medium"
                    >
                      {ex.name}
                    </div>
                    <div
                      style={{ color: theme.subtitleTextColor }}
                      className="text-sm"
                    >
                      {ex.count} раз
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div style={{ color: theme.textColor }} className="font-bold">
                    {ex.totalE1RM.toFixed(1)}
                  </div>
                  {ex.changePercent !== null && (
                    <div
                      className="text-sm font-medium"
                      style={{
                        color: ex.changePercent < 0 ? "#ef4444" : "#10b981",
                      }}
                    >
                      {ex.changePercent > 0 ? "+" : ""}
                      {ex.changePercent.toFixed(1)}%
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{ color: theme.subtitleTextColor }}
            className="text-center py-8 text-sm"
          >
            Нет данных об упражнениях
          </div>
        )}
      </Card>
    </div>
  );
};
