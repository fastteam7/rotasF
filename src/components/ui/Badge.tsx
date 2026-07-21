import { memo, type ReactNode } from 'react';
import { cn } from '@/utils';

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
  dot?: boolean;
  onClick?: () => void;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  primary: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
  success: 'bg-success-light text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  warning: 'bg-warning-light text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  danger: 'bg-danger-light text-red-700 dark:bg-red-900/30 dark:text-red-400',
  info: 'bg-info-light text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-gray-500',
  primary: 'bg-primary-500',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
};

export const Badge = memo(function Badge({
  children,
  variant = 'default',
  size = 'sm',
  className,
  dot,
  onClick,
}: BadgeProps) {
  const baseClasses = cn(
    'inline-flex items-center gap-1.5 font-medium rounded-full whitespace-nowrap',
    variantStyles[variant],
    sizeStyles[size],
    onClick && 'cursor-pointer hover:opacity-80 transition-opacity',
    className
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={baseClasses}>
        {dot && (
          <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant])} />
        )}
        {children}
      </button>
    );
  }

  return (
    <span className={baseClasses}>
      {dot && (
        <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant])} />
      )}
      {children}
    </span>
  );
});
