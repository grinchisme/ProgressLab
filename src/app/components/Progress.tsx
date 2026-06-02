import React from 'react';
import { useTelegramTheme } from '../telegram-theme';

interface ProgressBarProps {
  value: number;
  max?: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'accent' | 'success' | 'warning' | 'error';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  showLabel = false,
  size = 'md',
  color = 'accent',
}) => {
  const theme = useTelegramTheme();
  const percentage = Math.min((value / max) * 100, 100);

  const getColor = () => {
    switch (color) {
      case 'accent':
        return theme.accentTextColor;
      case 'success':
        return '#10b981';
      case 'warning':
        return '#f59e0b';
      case 'error':
        return theme.destructiveTextColor;
    }
  };

  const getHeight = () => {
    switch (size) {
      case 'sm':
        return 'h-1';
      case 'md':
        return 'h-2';
      case 'lg':
        return 'h-3';
    }
  };

  return (
    <div className="w-full">
      <div
        style={{ backgroundColor: theme.secondaryBgColor }}
        className={`w-full rounded-full overflow-hidden ${getHeight()}`}
      >
        <div
          style={{
            width: `${percentage}%`,
            backgroundColor: getColor(),
          }}
          className="h-full transition-all duration-300 ease-out"
        />
      </div>
      {showLabel && (
        <div
          style={{ color: theme.subtitleTextColor }}
          className="mt-1 text-xs text-right"
        >
          {Math.round(percentage)}%
        </div>
      )}
    </div>
  );
};

interface CircularProgressProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  color?: string;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  value,
  max = 100,
  size = 120,
  strokeWidth = 8,
  showLabel = true,
  color,
}) => {
  const theme = useTelegramTheme();
  const percentage = Math.min((value / max) * 100, 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  const progressColor = color || theme.accentTextColor;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.secondaryBgColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={progressColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            style={{ color: theme.textColor }}
            className="text-2xl font-bold"
          >
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  );
};
