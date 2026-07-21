import { memo, useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils';
import { Button } from './Button';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  side?: 'left' | 'right' | 'bottom';
  showClose?: boolean;
}

export const Drawer = memo(function Drawer({
  isOpen,
  onClose,
  title,
  children,
  side = 'right',
  showClose = true,
}: DrawerProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const sideStyles = {
    left: 'left-0 top-0 h-full w-80 max-w-[85vw] animate-[slideInLeft_0.3s_ease-out]',
    right: 'right-0 top-0 h-full w-80 max-w-[85vw] animate-[slideInRight_0.3s_ease-out]',
    bottom: 'bottom-0 left-0 right-0 max-h-[85vh] rounded-t-3xl animate-slide-up',
  };

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 backdrop animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={cn(
          'absolute bg-surface shadow-xl flex flex-col',
          sideStyles[side]
        )}
      >
        {/* Header */}
        {(title || showClose) && (
          <div className="flex items-center justify-between p-4 border-b border-default shrink-0">
            {side === 'bottom' && (
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-10 h-1 bg-gray-300 rounded-full" />
            )}
            <h2 className="text-lg font-semibold text-primary">{title}</h2>
            {showClose && (
              <Button variant="ghost" size="sm" onClick={onClose} className="p-2">
                <X className="w-5 h-5" />
              </Button>
            )}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 pb-safe">
          {children}
        </div>
      </div>
    </div>
  );
});
