import { ReactNode } from 'react';
import { useTheme } from '../../hooks/useTheme';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => {
  const theme = useTheme();

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div
        style={{ color: theme.hintColor }}
        className="mb-4 opacity-50"
      >
        {icon}
      </div>
      <h2
        style={{ color: theme.textColor }}
        className="text-xl font-bold mb-2"
      >
        {title}
      </h2>
      <p
        style={{ color: theme.subtitleTextColor }}
        className="text-sm mb-6 max-w-sm"
      >
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
};
