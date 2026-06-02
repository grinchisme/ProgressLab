import { InputHTMLAttributes, forwardRef } from 'react';
import { useTheme } from '../../hooks/useTheme';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, className = '', ...props }, ref) => {
    const theme = useTheme();

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            style={{ color: theme.subtitleTextColor }}
            className="text-sm font-medium"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          style={{
            backgroundColor: theme.secondaryBgColor,
            color: theme.textColor,
            borderColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
          }}
          className={`
            w-full px-4 py-3 rounded-xl border
            placeholder:text-gray-400
            focus:outline-none focus:ring-2 focus:ring-opacity-50
            transition-all
            ${className}
          `}
          {...props}
        />
      </div>
    );
  }
);

Input.displayName = 'Input';