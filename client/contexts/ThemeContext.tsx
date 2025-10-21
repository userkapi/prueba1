import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Theme = 'light' | 'dark' | 'auto';
export type ColorScheme = 'warm' | 'cool' | 'nature' | 'cosmic';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
}

const colorSchemes = {
  warm: {
    name: 'Cálido',
    primary: '#f97316', // Orange
    secondary: '#f59e0b', // Amber
    accent: '#ef4444', // Red
    muted: '#f3f4f6'
  },
  cool: {
    name: 'Fresco',
    primary: '#3b82f6', // Blue
    secondary: '#06b6d4', // Cyan
    accent: '#8b5cf6', // Violet
    muted: '#f1f5f9'
  },
  nature: {
    name: 'Naturaleza',
    primary: '#22c55e', // Green
    secondary: '#84cc16', // Lime
    accent: '#eab308', // Yellow
    muted: '#f0fdf4'
  },
  cosmic: {
    name: 'Cósmico',
    primary: '#8b5cf6', // Violet
    secondary: '#ec4899', // Pink
    accent: '#06b6d4', // Cyan
    muted: '#faf5ff'
  }
};

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme] = useState<Theme>('light');
  const [colorScheme, setColorScheme] = useState<ColorScheme>('warm');
  const [isDark] = useState(false);

  // Load color scheme preferences from localStorage
  useEffect(() => {
    const savedColorScheme = localStorage.getItem('tioskap-color-scheme') as ColorScheme;

    if (savedColorScheme) setColorScheme(savedColorScheme);
  }, []);

  // Apply color scheme to document (always light mode)
  useEffect(() => {
    const root = document.documentElement;
    const scheme = colorSchemes[colorScheme];

    // Always use light mode
    root.classList.remove('dark');
    root.classList.add('light');

    // Update CSS custom properties for color scheme
    root.style.setProperty('--theme-primary', scheme.primary);
    root.style.setProperty('--theme-secondary', scheme.secondary);
    root.style.setProperty('--theme-accent', scheme.accent);
    root.style.setProperty('--theme-muted', scheme.muted);

    // Save preferences
    localStorage.setItem('tioskap-color-scheme', colorScheme);
  }, [colorScheme]);

  const toggleTheme = () => {
    // Theme toggle disabled - always light mode
  };

  return (
    <ThemeContext.Provider 
      value={{ 
        theme, 
        setTheme, 
        colorScheme, 
        setColorScheme, 
        isDark, 
        toggleTheme 
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export { colorSchemes };
