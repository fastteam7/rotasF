import { memo, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils';

interface ChipProps {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  leftIcon?: ReactNode;
  className?: string;
}

export const Chip = memo(function Chip({
  children,
  selected = false,
  onClick,
  onRemove,
  leftIcon,
  className,
}: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-sm font-medium transition-all duration-150',
        'touch-feedback',
        selected
          ? 'bg-primary-600 text-white'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700',
        className
      )}
    >
      {leftIcon}
      <span>{children}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 p-0.5 rounded-full hover:bg-white/20"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </button>
  );
});

interface ChipGroupProps {
  children: ReactNode;
  className?: string;
}

export const ChipGroup = memo(function ChipGroup({ children, className }: ChipGroupProps) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {children}
    </div>
  );
});
