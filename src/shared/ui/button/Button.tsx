import { ButtonHTMLAttributes } from 'react';
import { motion } from 'motion/react';
import { useTheme } from '../../hooks/useTheme';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) => {
  const theme = useTheme();

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: theme.buttonColor,
          color: theme.buttonTextColor,
        };
      case 'secondary':
        return {
          backgroundColor: theme.secondaryBgColor,
          color: theme.textColor,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          color: theme.accentTextColor,
        };
      case 'destructive':
        return {
          backgroundColor: `${theme.destructiveTextColor}15`,
          color: theme.destructiveTextColor,
        };
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-2 text-sm';
      case 'md':
        return 'px-4 py-3 text-base';
      case 'lg':
        return 'px-6 py-4 text-lg';
    }
  };

  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.96 }}
      transition={{ duration: 0.1 }}
      style={getVariantStyles()}
      className={`
        rounded-xl font-medium transition-opacity
        ${getSizeClasses()}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'opacity-100'}
        ${className}
        flex items-center justify-center gap-2
      `}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </motion.button>
  );
};
