import React from 'react';
import { User, Trophy, TrendingUp, Calendar, Target, Settings } from 'lucide-react';
import { motion } from 'motion/react';
import { useWorkout } from '../workout-context';
import { useTelegramTheme } from '../telegram-theme';
import { Card } from '../components/Card';

export const ProfileScreen: React.FC = () => {
  const { workouts, getWorkoutStats } = useWorkout();
  const theme = useTelegramTheme();
  const stats = getWorkoutStats();

  const completedWorkouts = workouts.filter((w) => w.isCompleted);
  
  const totalSets = completedWorkouts.reduce((sum, workout) => {
    return sum + workout.exercises.reduce((exerciseSum, exercise) => {
      return exerciseSum + exercise.sets.length;
    }, 0);
  }, 0);

  const achievements = [
    { id: 1, name: 'Первая тренировка', icon: '🎯', achieved: completedWorkouts.length >= 1 },
    { id: 2, name: '10 тренировок', icon: '💪', achieved: completedWorkouts.length >= 10 },
    { id: 3, name: '50 тренировок', icon: '🔥', achieved: completedWorkouts.length >= 50 },
    { id: 4, name: '100 тренировок', icon: '⭐', achieved: completedWorkouts.length >= 100 },
  ];

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: theme.bgColor }}>
      <div className="p-4">
        <h1
          style={{ color: theme.textColor }}
          className="text-3xl font-bold mb-6"
        >
          Профиль
        </h1>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="mb-6">
            <div className="flex items-center gap-4">
              <div
                style={{
                  backgroundColor: theme.accentTextColor + '20',
                  color: theme.accentTextColor,
                }}
                className="w-20 h-20 rounded-2xl flex items-center justify-center"
              >
                <User size={40} />
              </div>
              <div className="flex-1">
                <h2
                  style={{ color: theme.textColor }}
                  className="text-xl font-bold mb-1"
                >
                  Атлет
                </h2>
                <p
                  style={{ color: theme.subtitleTextColor }}
                  className="text-sm"
                >
                  Тренируюсь с {new Date().getFullYear()} года
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="mb-6">
            <h3
              style={{ color: theme.textColor }}
              className="text-lg font-semibold mb-4"
            >
              Статистика
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div
                style={{ backgroundColor: theme.secondaryBgColor }}
                className="p-4 rounded-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Calendar
                    size={20}
                    style={{ color: theme.accentTextColor }}
                  />
                  <span
                    style={{ color: theme.subtitleTextColor }}
                    className="text-sm"
                  >
                    Тренировки
                  </span>
                </div>
                <div
                  style={{ color: theme.textColor }}
                  className="text-2xl font-bold"
                >
                  {stats.totalWorkouts}
                </div>
              </div>

              <div
                style={{ backgroundColor: theme.secondaryBgColor }}
                className="p-4 rounded-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp
                    size={20}
                    style={{ color: theme.accentTextColor }}
                  />
                  <span
                    style={{ color: theme.subtitleTextColor }}
                    className="text-sm"
                  >
                    Прогресс
                  </span>
                </div>
                <div
                  style={{
                    color:
                      stats.averageProgress > 0
                        ? '#10b981'
                        : stats.averageProgress < 0
                        ? '#ef4444'
                        : theme.textColor,
                  }}
                  className="text-2xl font-bold"
                >
                  {stats.averageProgress > 0 ? '+' : ''}
                  {stats.averageProgress.toFixed(1)}%
                </div>
              </div>

              <div
                style={{ backgroundColor: theme.secondaryBgColor }}
                className="p-4 rounded-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Target
                    size={20}
                    style={{ color: theme.accentTextColor }}
                  />
                  <span
                    style={{ color: theme.subtitleTextColor }}
                    className="text-sm"
                  >
                    Подходы
                  </span>
                </div>
                <div
                  style={{ color: theme.textColor }}
                  className="text-2xl font-bold"
                >
                  {totalSets}
                </div>
              </div>

              <div
                style={{ backgroundColor: theme.secondaryBgColor }}
                className="p-4 rounded-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Trophy
                    size={20}
                    style={{ color: theme.accentTextColor }}
                  />
                  <span
                    style={{ color: theme.subtitleTextColor }}
                    className="text-sm"
                  >
                    Тоннаж
                  </span>
                </div>
                <div
                  style={{ color: theme.textColor }}
                  className="text-2xl font-bold"
                >
                  {(stats.totalVolume / 1000).toFixed(1)}т
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="mb-6">
            <h3
              style={{ color: theme.textColor }}
              className="text-lg font-semibold mb-4"
            >
              Достижения
            </h3>
            
            <div className="grid grid-cols-2 gap-3">
              {achievements.map((achievement, index) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  style={{
                    backgroundColor: achievement.achieved
                      ? theme.accentTextColor + '20'
                      : theme.secondaryBgColor,
                    opacity: achievement.achieved ? 1 : 0.5,
                  }}
                  className="p-4 rounded-xl text-center"
                >
                  <div className="text-3xl mb-2">{achievement.icon}</div>
                  <div
                    style={{ color: theme.textColor }}
                    className="text-sm font-medium"
                  >
                    {achievement.name}
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <button
              className="w-full flex items-center justify-between py-2"
              onClick={() => {
                // Settings action
              }}
            >
              <div className="flex items-center gap-3">
                <Settings
                  size={24}
                  style={{ color: theme.accentTextColor }}
                />
                <span
                  style={{ color: theme.textColor }}
                  className="font-medium"
                >
                  Настройки
                </span>
              </div>
              <span style={{ color: theme.hintColor }}>→</span>
            </button>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
