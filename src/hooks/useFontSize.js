import { useEffect, useState } from 'react';

const STORAGE_KEY = 'yt-font-size';
export const DEFAULT_FONT_SIZE = 16;
const MIN_FONT_SIZE = 12;
const MAX_FONT_SIZE = 28;
const STEP = 2;

// Every modal uses this hook, so the chosen size must be shared between them and survive
// a restart. A module-level value plus listeners does that without a context provider.
const listeners = new Set();

const clamp = (value) => Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, value));

function readStored() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return typeof saved === 'number' ? clamp(saved) : DEFAULT_FONT_SIZE;
  } catch {
    return DEFAULT_FONT_SIZE;
  }
}

let current = readStored();

function apply(next) {
  current = clamp(next);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Storage full or unavailable — the size still applies for this session
  }
  listeners.forEach(listener => listener(current));
}

// Used by Export/Import and Reset All, which live outside the modals.
export function getFontSize() {
  return current;
}

export function setFontSize(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return;
  apply(value);
}

export default function useFontSize() {
  const [fontSize, setFontSize] = useState(current);

  useEffect(() => {
    listeners.add(setFontSize);
    setFontSize(current);
    return () => listeners.delete(setFontSize);
  }, []);

  const increaseFont = () => apply(current + STEP);
  const decreaseFont = () => apply(current - STEP);
  const resetFont = () => apply(DEFAULT_FONT_SIZE);

  return { fontSize, increaseFont, decreaseFont, resetFont };
}
