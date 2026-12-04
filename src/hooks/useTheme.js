import { useState, useEffect } from 'react';
import useLocalStorage from './useLocalStorage';

// The theme uses the accent on top of two different surfaces: filled primary buttons (white
// text) and accent-coloured text such as the Usage titles. A user-picked accent can be too
// bright or too dark for either, so each use gets an adjusted shade with the same hue.
const AA_TEXT = 4.6; // 4.5 plus a small margin for rounding

function parseHex(hex) {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!match) return null;
  let digits = match[1];
  if (digits.length === 3) digits = digits.split('').map(c => c + c).join('');
  return [0, 2, 4].map(i => parseInt(digits.slice(i, i + 2), 16));
}

function toHex(rgb) {
  return '#' + rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
}

function luminance(rgb) {
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
}

function contrast(a, b) {
  const pair = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (pair[0] + 0.05) / (pair[1] + 0.05);
}

// Mix the accent towards black or white in 5 % steps until it clears AA_TEXT against the
// surface. Used for filled buttons (surface is white, text is white) and for accent text
// (surface is the page background of the active theme).
function adjustAccent(hex, surface, towards) {
  const rgb = parseHex(hex);
  const surfaceRgb = parseHex(surface);
  if (!rgb || !surfaceRgb) return hex;
  if (contrast(rgb, surfaceRgb) >= AA_TEXT) return hex;
  const target = towards === 'black' ? [0, 0, 0] : [255, 255, 255];
  for (let step = 0.05; step <= 1.0001; step += 0.05) {
    const mixed = rgb.map((v, i) => v * (1 - step) + target[i] * step);
    if (contrast(mixed, surfaceRgb) >= AA_TEXT) return toHex(mixed);
  }
  return towards === 'black' ? '#000000' : '#ffffff';
}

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
    const lightSurface = theme === 'light' || (theme === 'system' && systemPrefersLight);
    root.style.setProperty('--accent', accentColor);
    // Primary buttons keep white text, so the fill is darkened until white clears AA.
    root.style.setProperty('--accent-btn', adjustAccent(accentColor, '#ffffff', 'black'));
    // Accent text sits on the page background; darken it on light, lighten it on dark.
    root.style.setProperty(
      '--accent-text',
      adjustAccent(accentColor, lightSurface ? '#f2f2f2' : '#0f0f0f', lightSurface ? 'black' : 'white')
    );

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
