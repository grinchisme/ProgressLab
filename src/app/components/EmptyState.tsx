import React from 'react';
import { useTelegramTheme } from '../telegram-theme';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  const theme = useTelegramTheme();

  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <div
        style={{ color: theme.hintColor }}
        className="mb-4 opacity-50"
      >
        {icon}
      </div>
      <h3
        style={{ color: theme.textColor }}
        className="text-lg font-semibold mb-2"
      >
        {title}
      </h3>
      {description && (
        <p
          style={{ color: theme.subtitleTextColor }}
          className="text-sm mb-6 max-w-sm"
        >
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
};
