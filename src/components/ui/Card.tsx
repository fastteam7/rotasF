import { memo, type ReactNode, type HTMLAttributes } from 'react';
import { cn } from '@/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'ghost';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
}

const variantStyles = {
  default: 'bg-surface border border-default',
  elevated: 'bg-elevated shadow-md',
  outlined: 'bg-transparent border border-default',
  ghost: 'bg-transparent',
};

const paddingStyles = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export const Card = memo(function Card({
  children,
  variant = 'default',
  padding = 'md',
  hover = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl transition-all duration-200',
        variantStyles[variant],
        paddingStyles[padding],
        hover && 'cursor-pointer hover:shadow-lg hover:-translate-y-0.5 touch-feedback',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: { value: number; isPositive: boolean };
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  onClick?: () => void;
}

const colorStyles = {
  primary: 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400',
  success: 'bg-success-light text-success dark:bg-emerald-900/30 dark:text-emerald-400',
  warning: 'bg-warning-light text-warning dark:bg-amber-900/30 dark:text-amber-400',
  danger: 'bg-danger-light text-danger dark:bg-red-900/30 dark:text-red-400',
  info: 'bg-info-light text-info dark:bg-cyan-900/30 dark:text-cyan-400',
};

export const StatCard = memo(function StatCard({
  title,
  value,
  icon,
  trend,
  color = 'primary',
  onClick,
}: StatCardProps) {
  return (
    <Card
      hover={!!onClick}
      onClick={onClick}
      className="overflow-hidden"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-secondary truncate">{title}</p>
          <p className="text-2xl font-bold text-primary mt-1">{value}</p>
          {trend && (
            <p className={cn(
              'text-xs font-medium mt-2 flex items-center gap-1',
              trend.isPositive ? 'text-success' : 'text-danger'
            )}>
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
              <span className="text-tertiary">vs ontem</span>
            </p>
          )}
        </div>
        <div className={cn('p-3 rounded-xl', colorStyles[color])}>
          {icon}
        </div>
      </div>
    </Card>
  );
});

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export const CardHeader = memo(function CardHeader({
  title,
  subtitle,
  action,
}: CardHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <h3 className="font-semibold text-primary">{title}</h3>
        {subtitle && (
          <p className="text-sm text-secondary">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
});
