import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutGrid, PenTool, Settings, Shield, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Avatar from '../components/Avatar';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/dashboard', label: 'Rooms', icon: LayoutGrid },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-white dark:bg-[#0B0E14]">
      <aside className="flex w-64 shrink-0 flex-col border-r border-border dark:border-white/5 p-5">
        <div className="mb-8 flex items-center gap-2.5 px-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-glow">
            <PenTool size={18} />
          </div>
          <span className="font-display text-base font-bold">WhiteBoard Pro</span>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent text-primary-700 dark:bg-primary/15 dark:text-primary-300'
                    : 'text-ink/70 hover:bg-black/5 dark:text-gray-400 dark:hover:bg-white/5'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent text-primary-700 dark:bg-primary/15 dark:text-primary-300'
                    : 'text-ink/70 hover:bg-black/5 dark:text-gray-400 dark:hover:bg-white/5'
                }`
              }
            >
              <Shield size={18} />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="mt-auto space-y-1 border-t border-border dark:border-white/5 pt-4">
          <button
            onClick={toggleTheme}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink/70 hover:bg-black/5 dark:text-gray-400 dark:hover:bg-white/5 transition-colors"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={18} />
            Log out
          </button>
          <NavLink
            to="/profile"
            className="mt-2 flex items-center gap-2.5 rounded-xl px-2 py-2 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <Avatar user={user} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="truncate text-xs text-gray-400">{user?.email}</p>
            </div>
          </NavLink>
        </div>
      </aside>

      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="flex-1 overflow-y-auto"
      >
        {children}
      </motion.main>
    </div>
  );
}
