import React, { InputHTMLAttributes } from 'react';
import { useTelegramTheme } from '../telegram-theme';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  className = '',
  ...props
}) => {
  const theme = useTelegramTheme();

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          style={{ color: theme.sectionHeaderTextColor }}
          className="text-sm font-medium"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: theme.hintColor }}
          >
            {icon}
          </div>
        )}
        <input
          style={{
            backgroundColor: theme.secondaryBgColor,
            color: theme.textColor,
            borderColor: error
              ? theme.destructiveTextColor
              : theme.isDark
              ? 'rgba(255, 255, 255, 0.1)'
              : 'rgba(0, 0, 0, 0.05)',
          }}
          className={`
            w-full rounded-xl border px-4 py-3 text-base
            transition-colors focus:outline-none
            ${icon ? 'pl-10' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && (
        <span
          style={{ color: theme.destructiveTextColor }}
          className="text-sm"
        >
          {error}
        </span>
      )}
    </div>
  );
};

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const TextArea: React.FC<TextAreaProps> = ({
  label,
  error,
  className = '',
  ...props
}) => {
  const theme = useTelegramTheme();

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          style={{ color: theme.sectionHeaderTextColor }}
          className="text-sm font-medium"
        >
          {label}
        </label>
      )}
      <textarea
        style={{
          backgroundColor: theme.secondaryBgColor,
          color: theme.textColor,
          borderColor: error
            ? theme.destructiveTextColor
            : theme.isDark
            ? 'rgba(255, 255, 255, 0.1)'
            : 'rgba(0, 0, 0, 0.05)',
        }}
        className={`
          w-full rounded-xl border px-4 py-3 text-base
          transition-colors focus:outline-none resize-none
          ${className}
        `}
        {...props}
      />
      {error && (
        <span
          style={{ color: theme.destructiveTextColor }}
          className="text-sm"
        >
          {error}
        </span>
      )}
    </div>
  );
};
