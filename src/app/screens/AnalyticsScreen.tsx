import React, { useState, useMemo } from 'react';
import { TrendingUp, Dumbbell, Calendar } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { motion } from 'motion/react';
import { useWorkout } from '../workout-context';
import { useTelegramTheme } from '../telegram-theme';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { AnalyticsPeriod } from '../types';
import { resolveMuscleGroup } from '../../entities/exercise/lib/resolveMuscleGroup';

export const AnalyticsScreen: React.FC = () => {
  const { workouts } = useWorkout();
  const theme = useTelegramTheme();
  const [period, setPeriod] = useState<AnalyticsPeriod>('month');
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [isExerciseListOpen, setIsExerciseListOpen] = useState(false);

  const completedWorkouts = workouts.filter((w) => w.isCompleted);

  const filteredWorkouts = useMemo(() => {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'all':
        return completedWorkouts;
    }

    return completedWorkouts.filter((w) => new Date(w.date) >= startDate);
  }, [completedWorkouts, period]);

  const volumeData = useMemo(() => {
    return filteredWorkouts
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map((w) => ({
        date: new Date(w.date).toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'short',
        }),
        volume: w.totalVolume || 0,
      }));
  }, [filteredWorkouts]);

  const allExercises = useMemo(() => {
    const exerciseMap = new Map<string, { count: number; totalVolume: number }>();

    filteredWorkouts.forEach((workout) => {
      workout.exercises.forEach((exercise) => {
        const volume = exercise.sets.reduce(
          (sum, set) => sum + set.weight * set.reps,
          0
        );
        const existing = exerciseMap.get(exercise.name) || {
          count: 0,
          totalVolume: 0,
        };
        exerciseMap.set(exercise.name, {
          count: existing.count + 1,
          totalVolume: existing.totalVolume + volume,
        });
      });
    });

    return Array.from(exerciseMap.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.count - a.count);
  }, [filteredWorkouts]);

  const exerciseOptions = useMemo(() => {
    const map = new Map<string, string>();

    filteredWorkouts.forEach((workout) => {
      workout.exercises.forEach((exercise) => {
        const name = exercise.name.trim();
        if (!name) return;
        if (!map.has(name)) {
          map.set(name, name);
        }
      });
    });

    return Array.from(map.values()).sort((a, b) =>
      a.localeCompare(b, 'ru-RU')
    );
  }, [filteredWorkouts]);

  const exerciseWeightData = useMemo(() => {
    if (!selectedExercise) return [];

    const selectedKey = selectedExercise.trim().toLowerCase();

    return filteredWorkouts
      .map((workout) => {
        const match = workout.exercises.find((exercise) => {
          const normalizedName = exercise.name.trim().toLowerCase();
          return normalizedName.includes(selectedKey);
        });

        if (!match) return null;

        const maxWeight = match.sets.reduce(
          (max, set) => Math.max(max, set.weight),
          0
        );

        return {
          date: new Date(workout.date).toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'short',
          }),
          weight: maxWeight,
          timestamp: new Date(workout.date).getTime(),
        };
      })
      .filter(
        (
          item
        ): item is { date: string; weight: number; timestamp: number } =>
          item !== null
      )
      .sort((a, b) => a.timestamp - b.timestamp)
      .map(({ date, weight }) => ({ date, weight }));
  }, [filteredWorkouts, selectedExercise]);

  const muscleGroupData = useMemo(() => {
    const map = new Map<string, number>();

    filteredWorkouts.forEach((workout) => {
      workout.exercises.forEach((exercise) => {
        const volume = exercise.sets.reduce(
          (sum, set) => sum + set.weight * set.reps,
          0
        );
        const group = resolveMuscleGroup(exercise.name);
        map.set(group, (map.get(group) ?? 0) + volume);
      });
    });

    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredWorkouts]);

  const muscleGroupTotal = useMemo(
    () => muscleGroupData.reduce((sum, item) => sum + item.value, 0),
    [muscleGroupData]
  );

  const muscleGroupColors = useMemo(() => {
    const opacities = ['ff', 'cc', '99', '80', '66', '4d', '33', '26'];
    return opacities.map((opacity) => `${theme.accentTextColor}${opacity}`);
  }, [theme.accentTextColor]);

  const totalStats = useMemo(() => {
    const totalVolume = filteredWorkouts.reduce(
      (sum, w) => sum + (w.totalVolume || 0),
      0
    );
    const avgProgress =
      filteredWorkouts.length > 0
        ? filteredWorkouts.reduce((sum, w) => sum + (w.progress || 0), 0) /
          filteredWorkouts.length
        : 0;

    return {
      workouts: filteredWorkouts.length,
      totalVolume,
      avgProgress,
    };
  }, [filteredWorkouts]);

  if (completedWorkouts.length === 0) {
    return (
      <div className="min-h-screen pb-24" style={{ backgroundColor: theme.bgColor }}>
        <div className="p-4">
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
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: theme.bgColor }}>
      <div className="p-4">
        <h1
          style={{ color: theme.textColor }}
          className="text-3xl font-bold mb-6"
        >
          Аналитика
        </h1>

        <div
          style={{ backgroundColor: theme.secondaryBgColor }}
          className="flex rounded-xl p-1 mb-6"
        >
          <button
            onClick={() => setPeriod('week')}
            style={{
              backgroundColor:
                period === 'week' ? theme.accentTextColor : 'transparent',
              color:
                period === 'week' ? theme.buttonTextColor : theme.textColor,
            }}
            className="flex-1 px-4 py-2 rounded-lg transition-colors font-medium"
          >
            Неделя
          </button>
          <button
            onClick={() => setPeriod('month')}
            style={{
              backgroundColor:
                period === 'month' ? theme.accentTextColor : 'transparent',
              color:
                period === 'month' ? theme.buttonTextColor : theme.textColor,
            }}
            className="flex-1 px-4 py-2 rounded-lg transition-colors font-medium"
          >
            Месяц
          </button>
          <button
            onClick={() => setPeriod('all')}
            style={{
              backgroundColor:
                period === 'all' ? theme.accentTextColor : 'transparent',
              color:
                period === 'all' ? theme.buttonTextColor : theme.textColor,
            }}
            className="flex-1 px-4 py-2 rounded-lg transition-colors font-medium"
          >
            Всё время
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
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
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <div
                style={{ color: theme.subtitleTextColor }}
                className="text-xs mb-1"
              >
                Тоннаж
              </div>
              <div
                style={{ color: theme.textColor }}
                className="text-2xl font-bold"
              >
                {(totalStats.totalVolume / 1000).toFixed(1)}т
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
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
                      ? '#10b981'
                      : totalStats.avgProgress < 0
                      ? '#ef4444'
                      : theme.textColor,
                }}
                className="text-2xl font-bold"
              >
                {totalStats.avgProgress > 0 ? '+' : ''}
                {totalStats.avgProgress.toFixed(1)}%
              </div>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="mb-6">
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
                    stroke={theme.isDark ? '#ffffff20' : '#00000010'}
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
                      border: 'none',
                      borderRadius: 12,
                      color: theme.textColor,
                    }}
                    formatter={(value: number) => [`${value} кг`, 'Тоннаж']}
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
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="mb-6">
            <div className="flex items-center justify-between mb-4 gap-3">
              <h2
                style={{ color: theme.textColor }}
                className="text-lg font-semibold"
              >
                Рост веса
              </h2>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsExerciseListOpen((prev) => !prev)}
                  className="text-sm rounded-lg px-3 py-2 min-w-[180px] text-left transition-colors"
                  style={{
                    backgroundColor: theme.secondaryBgColor,
                    color: theme.textColor,
                  }}
                >
                  {selectedExercise ?? 'Выберите упражнение'}
                </button>

                {isExerciseListOpen && (
                  <div
                    className="absolute right-0 mt-2 w-64 max-h-56 overflow-auto rounded-xl shadow-lg z-10"
                    style={{
                      backgroundColor: theme.sectionBgColor,
                      border: theme.isDark
                        ? '1px solid rgba(255, 255, 255, 0.08)'
                        : '1px solid rgba(0, 0, 0, 0.06)',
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
                                : 'transparent',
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

            {!selectedExercise ? (
              <div
                style={{ color: theme.subtitleTextColor }}
                className="text-center py-8 text-sm"
              >
                Р’С‹Р±РµСЂРёС‚Рµ СѓРїСЂР°Р¶РЅРµРЅРёРµ
              </div>
            ) : exerciseWeightData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={exerciseWeightData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme.isDark ? '#ffffff20' : '#00000010'}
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
                      border: 'none',
                      borderRadius: 12,
                      color: theme.textColor,
                    }}
                    formatter={(value: number) => [
                      `${Math.round(value)} кг`,
                      'Макс. вес',
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="weight"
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
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="mb-6">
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
                      {muscleGroupData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={
                            muscleGroupColors[
                              index % muscleGroupColors.length
                            ]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: theme.sectionBgColor,
                        border: 'none',
                        borderRadius: 12,
                        color: theme.textColor,
                      }}
                      formatter={(value: number) => [
                        `${Math.round(value)} кг`,
                        'Тоннаж',
                      ]}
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
                            backgroundColor:
                              muscleGroupColors[
                                index % muscleGroupColors.length
                              ],
                          }}
                        />
                        <span style={{ color: theme.textColor }}>
                          {item.name}
                        </span>
                      </div>
                      <span style={{ color: theme.subtitleTextColor }}>
                        {muscleGroupTotal > 0
                          ? ((item.value / muscleGroupTotal) * 100).toFixed(0)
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
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <h2
              style={{ color: theme.textColor }}
              className="text-lg font-semibold mb-4"
            >
              Популярные упражнения
            </h2>
            {allExercises.length > 0 ? (
              <div className="space-y-3">
                {allExercises.slice(0, 5).map((exercise, index) => (
                  <motion.div
                    key={exercise.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    style={{
                      backgroundColor: theme.secondaryBgColor,
                    }}
                    className="flex items-center justify-between p-3 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        style={{
                          backgroundColor: theme.accentTextColor + '20',
                          color: theme.accentTextColor,
                        }}
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                      >
                        <Dumbbell size={20} />
                      </div>
                      <div>
                        <div
                          style={{ color: theme.textColor }}
                          className="font-medium"
                        >
                          {exercise.name}
                        </div>
                        <div
                          style={{ color: theme.subtitleTextColor }}
                          className="text-sm"
                        >
                          {exercise.count} раз
                        </div>
                      </div>
                    </div>
                    <div
                      style={{ color: theme.textColor }}
                      className="font-bold"
                    >
                      {(exercise.totalVolume / 1000).toFixed(1)}т
                    </div>
                  </motion.div>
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
        </motion.div>
      </div>
    </div>
  );
};
