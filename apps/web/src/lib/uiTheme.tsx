import React, { createContext, useContext, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export type UiTheme = 'light' | 'dark';

interface UiThemeContextValue {
  theme: UiTheme;
  setTheme: (next: UiTheme) => void;
  toggleTheme: () => void;
}

const UiThemeContext = createContext<UiThemeContextValue>({
  theme: 'dark',
  setTheme: () => {},
  toggleTheme: () => {},
});

const STORAGE_KEY = 'landing-studio-ui-theme';

function readInitialTheme(): UiTheme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

export const UiThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<UiTheme>(readInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.uiTheme = theme;
    if (theme === 'light') {
      root.classList.add('ls-light');
      root.classList.remove('ls-dark');
    } else {
      root.classList.add('ls-dark');
      root.classList.remove('ls-light');
    }
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const setTheme = (next: UiTheme) => setThemeState(next);
  const toggleTheme = () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <UiThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </UiThemeContext.Provider>
  );
};

export function useUiTheme() {
  return useContext(UiThemeContext);
}

export const ThemeToggleButton: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const { theme, toggleTheme } = useUiTheme();
  const isLight = theme === 'light';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isLight ? 'Chuyển sang Giao diện Tối (Dark Mode)' : 'Chuyển sang Giao diện Sáng (Light Mode)'}
      className="ls-theme-toggle inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 px-2.5 py-2 text-xs font-bold text-slate-200 transition hover:border-indigo-500 hover:text-white"
    >
      {isLight ? (
        <Moon className="h-3.5 w-3.5 text-indigo-600" />
      ) : (
        <Sun className="h-3.5 w-3.5 text-amber-400" />
      )}
      {!compact && <span className="hidden sm:inline">{isLight ? 'Chế độ Tối' : 'Chế độ Sáng'}</span>}
    </button>
  );
};
