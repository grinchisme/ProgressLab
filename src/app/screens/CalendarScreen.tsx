import React, { useState, useMemo } from 'react';
import { Calendar as CalendarIcon, List, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useWorkout } from '../workout-context';
import { useTelegramTheme } from '../telegram-theme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { ViewMode } from '../types';

export const CalendarScreen: React.FC = () => {
  const { workouts } = useWorkout();
  const theme = useTelegramTheme();
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [currentDate, setCurrentDate] = useState(new Date());

  const completedWorkouts = workouts.filter((w) => w.isCompleted);

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: theme.bgColor }}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-6">
          <h1
            style={{ color: theme.textColor }}
            className="text-3xl font-bold"
          >
            Календарь
          </h1>
          
          <div
            style={{ backgroundColor: theme.secondaryBgColor }}
            className="flex rounded-xl p-1"
          >
            <button
              onClick={() => setViewMode('month')}
              style={{
                backgroundColor: viewMode === 'month' ? theme.accentTextColor : 'transparent',
                color: viewMode === 'month' ? theme.buttonTextColor : theme.textColor,
              }}
              className="px-4 py-2 rounded-lg transition-colors"
            >
              <CalendarIcon size={20} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              style={{
                backgroundColor: viewMode === 'list' ? theme.accentTextColor : 'transparent',
                color: viewMode === 'list' ? theme.buttonTextColor : theme.textColor,
              }}
              className="px-4 py-2 rounded-lg transition-colors"
            >
              <List size={20} />
            </button>
          </div>
        </div>

        {viewMode === 'month' ? (
          <MonthView
            workouts={completedWorkouts}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
          />
        ) : (
          <ListView workouts={completedWorkouts} />
        )}
      </div>
    </div>
  );
};

interface MonthViewProps {
  workouts: any[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

const MonthView: React.FC<MonthViewProps> = ({ workouts, currentDate, onDateChange }) => {
  const theme = useTelegramTheme();

  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysCount = lastDay.getDate();
    const startDay = firstDay.getDay();

    const days: (Date | null)[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < (startDay === 0 ? 6 : startDay - 1); i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let i = 1; i <= daysCount; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  }, [currentDate]);

  const getWorkoutsForDate = (date: Date) => {
    return workouts.filter((w) => {
      const workoutDate = new Date(w.date);
      return (
        workoutDate.getDate() === date.getDate() &&
        workoutDate.getMonth() === date.getMonth() &&
        workoutDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const handlePrevMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    onDateChange(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    onDateChange(newDate);
  };

  const monthName = currentDate.toLocaleDateString('ru-RU', {
    month: 'long',
    year: 'numeric',
  });

  const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  return (
    <div>
      <Card className="mb-4">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            size="sm"
            icon={<ChevronLeft size={20} />}
            onClick={handlePrevMonth}
          />
          <h2
            style={{ color: theme.textColor }}
            className="text-lg font-semibold capitalize"
          >
            {monthName}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            icon={<ChevronRight size={20} />}
            onClick={handleNextMonth}
          />
        </div>

        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day) => (
            <div
              key={day}
              style={{ color: theme.subtitleTextColor }}
              className="text-center text-sm font-medium py-2"
            >
              {day}
            </div>
          ))}

          {daysInMonth.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} />;
            }

            const dayWorkouts = getWorkoutsForDate(day);
            const hasWorkout = dayWorkouts.length > 0;
            const isToday =
              day.getDate() === new Date().getDate() &&
              day.getMonth() === new Date().getMonth() &&
              day.getFullYear() === new Date().getFullYear();

            return (
              <motion.button
                key={day.toISOString()}
                whileTap={{ scale: 0.9 }}
                style={{
                  backgroundColor: hasWorkout
                    ? theme.accentTextColor + '20'
                    : isToday
                    ? theme.secondaryBgColor
                    : 'transparent',
                  color: hasWorkout ? theme.accentTextColor : theme.textColor,
                  borderColor: isToday ? theme.accentTextColor : 'transparent',
                }}
                className="aspect-square rounded-xl flex items-center justify-center text-sm font-medium border-2 relative"
              >
                {day.getDate()}
                {hasWorkout && (
                  <div
                    style={{ backgroundColor: theme.accentTextColor }}
                    className="absolute bottom-1 w-1 h-1 rounded-full"
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </Card>

      {workouts.length === 0 && (
        <EmptyState
          icon={<CalendarIcon size={48} />}
          title="Нет тренировок"
          description="Начните тренироваться, чтобы увидеть статистику"
        />
      )}
    </div>
  );
};

interface ListViewProps {
  workouts: any[];
}

const ListView: React.FC<ListViewProps> = ({ workouts }) => {
  const theme = useTelegramTheme();

  const sortedWorkouts = useMemo(() => {
    return [...workouts].sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [workouts]);

  if (workouts.length === 0) {
    return (
      <EmptyState
        icon={<List size={48} />}
        title="Нет тренировок"
        description="Начните тренироваться, чтобы увидеть историю"
      />
    );
  }

  return (
    <div className="space-y-3">
      {sortedWorkouts.map((workout, index) => (
        <motion.div
          key={workout.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          <Card>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3
                    style={{ color: theme.textColor }}
                    className="text-lg font-semibold"
                  >
                    {workout.name}
                  </h3>
                  {workout.progress !== undefined && workout.progress !== 0 && (
                    <span
                      style={{
                        color: workout.progress > 0 ? '#10b981' : '#ef4444',
                        backgroundColor:
                          workout.progress > 0 ? '#10b98120' : '#ef444420',
                      }}
                      className="text-xs font-semibold px-2 py-1 rounded-full"
                    >
                      {workout.progress > 0 ? '+' : ''}
                      {workout.progress.toFixed(1)}%
                    </span>
                  )}
                </div>
                <p
                  style={{ color: theme.subtitleTextColor }}
                  className="text-sm"
                >
                  {new Date(workout.date).toLocaleDateString('ru-RU', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
                <div
                  style={{ color: theme.hintColor }}
                  className="text-sm mt-2"
                >
                  {workout.exercises.length} упражнений • {workout.totalVolume?.toLocaleString('ru-RU')} кг
                </div>
              </div>
              <div
                style={{
                  backgroundColor: theme.accentTextColor + '20',
                  color: theme.accentTextColor,
                }}
                className="w-12 h-12 rounded-xl flex items-center justify-center font-bold"
              >
                {new Date(workout.date).getDate()}
              </div>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};
