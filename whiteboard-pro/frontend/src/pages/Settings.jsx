import { useState } from 'react';
import { Moon, Sun, Keyboard, Bell, Globe } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import { useTheme } from '../context/ThemeContext';

const shortcuts = [
  { key: 'V', action: 'Select tool' },
  { key: 'P', action: 'Pen tool' },
  { key: 'H', action: 'Highlighter' },
  { key: 'E', action: 'Eraser' },
  { key: 'R', action: 'Rectangle' },
  { key: 'O', action: 'Circle' },
  { key: 'L', action: 'Line' },
  { key: 'A', action: 'Arrow' },
  { key: 'T', action: 'Text tool' },
  { key: 'S', action: 'Sticky note' },
  { key: 'Ctrl + Z', action: 'Undo' },
  { key: 'Ctrl + Shift + Z', action: 'Redo' },
  { key: 'Ctrl + D', action: 'Duplicate selection' },
  { key: 'Delete', action: 'Delete selection' },
  { key: 'Esc', action: 'Deselect / cancel' },
];

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState('English (US)');

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl px-8 py-10">
        <h1 className="font-display text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">Personalize your WhiteBoard Pro experience.</p>

        <div className="card mt-8 divide-y divide-border p-2 dark:divide-white/5">
          <SettingRow
            icon={theme === 'dark' ? Sun : Moon}
            title="Appearance"
            description="Toggle between light and dark mode"
          >
            <button
              onClick={toggleTheme}
              className={`relative h-6 w-11 rounded-full transition-colors ${theme === 'dark' ? 'bg-primary' : 'bg-gray-200'}`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${theme === 'dark' ? 'translate-x-5' : 'translate-x-0.5'}`}
              />
            </button>
          </SettingRow>

          <SettingRow icon={Bell} title="Notifications" description="Get notified about room activity">
            <button
              onClick={() => setNotifications((n) => !n)}
              className={`relative h-6 w-11 rounded-full transition-colors ${notifications ? 'bg-primary' : 'bg-gray-200'}`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${notifications ? 'translate-x-5' : 'translate-x-0.5'}`}
              />
            </button>
          </SettingRow>

          <SettingRow icon={Globe} title="Language" description="Interface language">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-lg border border-border bg-white px-3 py-1.5 text-sm dark:border-white/10 dark:bg-white/5"
            >
              <option>English (US)</option>
              <option>Español</option>
              <option>Français</option>
              <option>Deutsch</option>
            </select>
          </SettingRow>
        </div>

        <div className="card mt-6 p-5">
          <div className="mb-4 flex items-center gap-2">
            <Keyboard size={18} className="text-primary" />
            <h3 className="font-semibold">Keyboard shortcuts</h3>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {shortcuts.map((s) => (
              <div key={s.key} className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5">
                <span className="text-gray-500 dark:text-gray-400">{s.action}</span>
                <kbd className="rounded-md border border-border bg-gray-50 px-2 py-0.5 font-mono text-xs dark:border-white/10 dark:bg-white/5">
                  {s.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function SettingRow({ icon: Icon, title, description, children }) {
  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-primary dark:bg-primary/15">
          <Icon size={17} />
        </div>
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-gray-400">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
