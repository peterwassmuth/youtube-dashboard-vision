import { useState, useEffect } from 'react';
import useLocalStorage from './useLocalStorage';

// Order of the three-state theme button in the header.
const THEMES = ['dark', 'light', 'system'];
const THEME_NAMES = { dark: 'Dark', light: 'Light', system: 'Follow system' };
const THEME_ICONS = { dark: '🌙', light: '☀️', system: '🖥️' };

export function useTheme() {
  const [theme, setTheme] = useLocalStorage('yt-theme', 'dark');
  const [accentColor, setAccentColor] = useLocalStorage('yt-accent', '#ff0000');
  const [visionMode, setVisionMode] = useLocalStorage('yt-vision-mode', false);

  const [systemPrefersLight, setSystemPrefersLight] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches
  );

  // Apply theme & vision mode to DOM
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent', accentColor);

    if (theme === 'light') {
      document.body.classList.add('light');
    } else if (theme === 'dark') {
      document.body.classList.remove('light');
    } else {
      // Depends on systemPrefersLight below, so a system change while the app is open repaints.
      document.body.classList.toggle('light', systemPrefersLight);
    }

    document.body.classList.toggle('vision-mode', visionMode);
  }, [theme, accentColor, visionMode, systemPrefersLight]);

  // Listen for system theme changes
  useEffect(() => {
    if (theme !== 'system') return;
    const mql = window.matchMedia('(prefers-color-scheme: light)');
    const handler = (e) => setSystemPrefersLight(e.matches);
    setSystemPrefersLight(mql.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [theme]);

  const isLight = theme === 'light' || (theme === 'system' && systemPrefersLight);
  const themeIcon = THEME_ICONS[theme] || THEME_ICONS.dark;
  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  const themeName = theme === 'system'
    ? `Follow system (currently ${isLight ? 'light' : 'dark'})`
    : (THEME_NAMES[theme] || THEME_NAMES.dark);

  // Three-state cycle: dark -> light -> follow system -> dark.
  const toggleTheme = () => {
    setTheme(nextTheme);
  };

  return {
    theme, setTheme, accentColor, setAccentColor,
    visionMode, setVisionMode, isLight, themeIcon, themeName,
    nextThemeName: THEME_NAMES[nextTheme], toggleTheme,
  };
}
