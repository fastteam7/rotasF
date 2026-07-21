import { memo } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Building2, Route, Plus, Settings } from 'lucide-react';
import { cn } from '@/utils';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  highlight?: boolean;
}

const navItems: NavItem[] = [
  { label: 'Inicio', path: '/', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Empresas', path: '/empresas', icon: <Building2 className="w-5 h-5" /> },
  { label: 'Nova', path: '/rotas/nova', icon: <Plus className="w-6 h-6" />, highlight: true },
  { label: 'Rotas', path: '/rotas', icon: <Route className="w-5 h-5" /> },
  { label: 'Config', path: '/configuracoes', icon: <Settings className="w-5 h-5" /> },
];

export const MobileNav = memo(function MobileNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 lg:hidden pb-safe">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-0.5 w-16 h-full transition-colors',
                item.highlight
                  ? 'relative -mt-4'
                  : isActive
                  ? 'text-primary-600'
                  : 'text-gray-400 dark:text-gray-500'
              )
            }
          >
            {({ isActive }) => (
              <>
                {item.highlight ? (
                  <div className="w-14 h-14 rounded-full bg-primary-600 flex items-center justify-center text-white shadow-lg shadow-primary-600/30">
                    {item.icon}
                  </div>
                ) : (
                  <>
                    {item.icon}
                    <span className={cn(
                      'text-[10px] font-medium',
                      isActive ? 'text-primary-600' : 'text-gray-400 dark:text-gray-500'
                    )}>
                      {item.label}
                    </span>
                  </>
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
});
