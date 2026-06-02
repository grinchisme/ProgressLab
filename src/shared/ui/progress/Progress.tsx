import { motion } from 'motion/react';
import { useTheme } from '../../hooks/useTheme';
import { COLORS } from '../../config/constants';

interface CircularProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

export const CircularProgress = ({
  value,
  size = 120,
  strokeWidth = 8,
  showLabel = true,
}: CircularProgressProps) => {
  const theme = useTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  const color = value >= 100 ? COLORS.SUCCESS : theme.buttonColor;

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
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeInOut' }}
        />
      </svg>
      {showLabel && (
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ color: theme.textColor }}
        >
          <span className="text-3xl font-bold">{Math.round(value)}%</span>
        </div>
      )}
    </div>
  );
};

interface LinearProgressProps {
  value: number;
  className?: string;
}

export const LinearProgress = ({ value, className = '' }: LinearProgressProps) => {
  const theme = useTheme();
  const color = value >= 100 ? COLORS.SUCCESS : theme.buttonColor;

  return (
    <div
      className={`w-full h-2 rounded-full overflow-hidden ${className}`}
      style={{ backgroundColor: theme.secondaryBgColor }}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(value, 100)}%` }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      />
    </div>
  );
};
