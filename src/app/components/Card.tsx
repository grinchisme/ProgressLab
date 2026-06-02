import React, { ReactNode } from 'react';
import { motion } from 'motion/react';
import { useTelegramTheme } from '../telegram-theme';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'md',
  onClick,
}) => {
  const theme = useTelegramTheme();

  const getPaddingClass = () => {
    switch (padding) {
      case 'none':
        return '';
      case 'sm':
        return 'p-3';
      case 'md':
        return 'p-4';
      case 'lg':
        return 'p-6';
    }
  };

  const Component = onClick ? motion.div : 'div';
  const motionProps = onClick
    ? {
        whileTap: { scale: 0.98 },
        transition: { duration: 0.1 },
      }
    : {};

  return (
    <Component
      onClick={onClick}
      style={{
        backgroundColor: theme.sectionBgColor,
        borderColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
      }}
      className={`
        rounded-2xl border
        ${onClick ? 'cursor-pointer' : ''}
        ${getPaddingClass()}
        ${className}
      `}
      {...motionProps}
    >
      {children}
    </Component>
  );
};
