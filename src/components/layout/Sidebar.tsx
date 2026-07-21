import { memo } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Route,
  Plus,
  Settings,
  MapPin,
  Star,
} from 'lucide-react';
import { cn } from '@/utils';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const mainNavItems: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Empresas', path: '/empresas', icon: <Building2 className="w-5 h-5" /> },
  { label: 'Minhas Rotas', path: '/rotas', icon: <Route className="w-5 h-5" /> },
];

const bottomNavItems: NavItem[] = [
  { label: 'Configurações', path: '/configuracoes', icon: <Settings className="w-5 h-5" /> },
];

export const Sidebar = memo(function Sidebar() {
  return (
    <div className="h-screen sticky top-0 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-gray-200 dark:border-gray-800 shrink-0">
        <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
          <MapPin className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-gray-900 dark:text-white text-lg leading-none">Rotas</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Florianópolis</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto">
        {/* Main Nav */}
        <div className="space-y-1">
          {mainNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150',
                  'hover:bg-gray-100 dark:hover:bg-gray-800',
                  isActive
                    ? 'bg-primary-50 text-primary-600 font-medium dark:bg-primary-900/20'
                    : 'text-gray-600 dark:text-gray-400'
                )
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>

        {/* Action Button */}
        <div className="mt-6 mb-4">
          <NavLink
            to="/rotas/nova"
            className="flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            <span>Nova Rota</span>
          </NavLink>
        </div>

        {/* Divider */}
        <div className="h-px bg-gray-200 dark:bg-gray-800 my-4" />

        {/* Quick Links */}
        <p className="px-3 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
          Acesso Rápido
        </p>
        <div className="space-y-1">
          <NavLink
            to="/rotas?favoritas=true"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <Star className="w-4 h-4" />
            <span className="text-sm">Rotas Favoritas</span>
          </NavLink>
        </div>
      </nav>

      {/* Bottom Nav */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800 shrink-0">
        {bottomNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150',
                'hover:bg-gray-100 dark:hover:bg-gray-800',
                isActive
                  ? 'bg-primary-50 text-primary-600 font-medium dark:bg-primary-900/20'
                  : 'text-gray-600 dark:text-gray-400'
              )
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
});
