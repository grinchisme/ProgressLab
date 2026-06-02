import { useEffect, useMemo, useState } from "react";
import {
  User,
  Trophy,
  TrendingUp,
  Calendar,
  Target,
  Settings,
} from "lucide-react";
import { motion } from "motion/react";
import { Card } from "../../../shared/ui/card/Card";
import { useTheme } from "../../../shared/hooks/useTheme";
import { useUserStore } from "../../../entities/user/model/store";
import { getWorkouts } from "../../../entities/workout/api/workoutApi";
import { Workout } from "../../../entities/workout/model/types";
import { useNavigate } from "react-router";
import { Loader } from "../../../app/components/ui/Loader";
import { calculateExerciseProgressAvg } from "../../../entities/workout/lib/progress";

export const ProfilePage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { telegramId, firstName, username } = useUserStore();

  const [workouts, setWorkouts] = useState<Workout[]>([]);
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

  const totalSets = useMemo(() => {
    return completedWorkouts.reduce((sum, workout) => {
      return (
        sum + workout.exercises.reduce((exSum, ex) => exSum + ex.sets.length, 0)
      );
    }, 0);
  }, [completedWorkouts]);

  const totalVolume = useMemo(() => {
    return completedWorkouts.reduce((sum, w) => sum + (w.totalVolume ?? 0), 0);
  }, [completedWorkouts]);

  const averageProgress = useMemo(() => {
    const values = completedWorkouts
      .map((w) => w.progress ?? 0)
      .filter((v) => v !== 0);

    if (!values.length) return 0;

    return values.reduce((a, b) => a + b, 0) / values.length;
  }, [completedWorkouts]);

  const e1rmChange = useMemo(() => {
    return calculateExerciseProgressAvg(completedWorkouts);
  }, [completedWorkouts]);

  const achievements = [
    {
      id: 1,
      name: "Первая тренировка",
      icon: "🎯",
      achieved: completedWorkouts.length >= 1,
    },
    {
      id: 2,
      name: "10 тренировок",
      icon: "💪",
      achieved: completedWorkouts.length >= 10,
    },
    {
      id: 3,
      name: "50 тренировок",
      icon: "🔥",
      achieved: completedWorkouts.length >= 50,
    },
    {
      id: 4,
      name: "100 тренировок",
      icon: "⭐",
      achieved: completedWorkouts.length >= 100,
    },
  ];

  if (isLoading) {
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
        Профиль
      </h1>

      {/* USER CARD */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="mb-6 p-5 rounded-2xl">
          <div className="flex items-center gap-4">
            <div
              style={{
                backgroundColor: theme.accentTextColor + "20",
                color: theme.accentTextColor,
              }}
              className="w-20 h-20 rounded-2xl flex items-center justify-center"
            >
              <User size={40} />
            </div>

            <div className="flex-1">
              <h2
                style={{ color: theme.textColor }}
                className="text-xl font-bold"
              >
                {firstName ?? "Пользователь"}
              </h2>

              <p style={{ color: theme.subtitleTextColor }} className="text-sm">
                @{username ?? "telegram"}
              </p>

              <p style={{ color: theme.hintColor }} className="text-xs mt-1">
                ID: {telegramId ?? "—"}
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* STATISTICS */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="mb-6 p-5 rounded-2xl">
          <h3
            style={{ color: theme.textColor }}
            className="text-lg font-semibold mb-4"
          >
            Статистика
          </h3>

          <div className="grid grid-cols-2 gap-4">
            {/* Workouts */}
            <StatBox
              icon={<Calendar size={20} />}
              label="Тренировки"
              value={completedWorkouts.length}
              theme={theme}
            />

            {/* Progress */}
            <StatBox
              icon={<TrendingUp size={20} />}
              label="Прогресс"
              value={`${e1rmChange > 0 ? "+" : ""}${e1rmChange.toFixed(1)}%`}
              theme={theme}
              valueColor={e1rmChange < 0 ? "#ef4444" : "#10b981"}
            />

            {/* Sets */}
            <StatBox
              icon={<Target size={20} />}
              label="Подходы"
              value={totalSets}
              theme={theme}
            />

            {/* Volume */}
            <StatBox
              icon={<Trophy size={20} />}
              label="Тоннаж"
              value={`${(totalVolume / 1000).toFixed(1)}т`}
              theme={theme}
            />
          </div>
        </Card>
      </motion.div>

      {/* ACHIEVEMENTS */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="mb-6 p-5 rounded-2xl">
          <h3
            style={{ color: theme.textColor }}
            className="text-lg font-semibold mb-4"
          >
            Достижения
          </h3>

          <div className="grid grid-cols-2 gap-3">
            {achievements.map((a, index) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                style={{
                  backgroundColor: a.achieved
                    ? theme.accentTextColor + "20"
                    : theme.secondaryBgColor,
                  opacity: a.achieved ? 1 : 0.5,
                }}
                className="p-4 rounded-xl text-center"
              >
                <div className="text-3xl mb-2">{a.icon}</div>
                <div
                  style={{ color: theme.textColor }}
                  className="text-sm font-medium"
                >
                  {a.name}
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* SETTINGS */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="p-5 rounded-2xl">
          <button
            className="w-full flex items-center justify-between"
            onClick={() => navigate("/settings")}
          >
            <div className="flex items-center gap-3">
              <Settings size={22} style={{ color: theme.accentTextColor }} />
              <span style={{ color: theme.textColor }} className="font-medium">
                Настройки
              </span>
            </div>
            <span style={{ color: theme.hintColor }}>→</span>
          </button>
        </Card>
      </motion.div>
    </div>
  );
};

interface StatBoxProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  theme: any;
  valueColor?: string;
}

const StatBox = ({ icon, label, value, theme, valueColor }: StatBoxProps) => (
  <div
    style={{ backgroundColor: theme.secondaryBgColor }}
    className="p-4 rounded-xl"
  >
    <div className="flex items-center gap-2 mb-2">
      <span style={{ color: theme.accentTextColor }}>{icon}</span>
      <span style={{ color: theme.subtitleTextColor }} className="text-sm">
        {label}
      </span>
    </div>

    <div
      style={{ color: valueColor ?? theme.textColor }}
      className="text-2xl font-bold"
    >
      {value}
    </div>
  </div>
);
