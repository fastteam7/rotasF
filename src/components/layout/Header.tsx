import { memo, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/hooks';
import { IconButton } from '@/components/ui';
import { cn } from '@/utils';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  actions?: ReactNode;
  transparent?: boolean;
}

export const Header = memo(function Header({
  title,
  subtitle,
  showBack = false,
  onBack,
  actions,
  transparent = false,
}: HeaderProps) {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-30 h-16 flex items-center justify-between px-4 lg:px-6',
        transparent
          ? 'bg-transparent'
          : 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800'
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        {showBack && (
          <IconButton
            icon={<ArrowLeft className="w-5 h-5" />}
            variant="ghost"
            label="Voltar"
            onClick={handleBack}
          />
        )}
        <div className="min-w-0">
          <h1 className="text-lg font-semibold text-gray-900 dark:text-white truncate">{title}</h1>
          {subtitle && (
            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {actions}
        <IconButton
          icon={isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          variant="ghost"
          label={isDark ? 'Tema claro' : 'Tema escuro'}
          onClick={toggleTheme}
          className="hidden lg:flex"
        />
      </div>
    </header>
  );
});
