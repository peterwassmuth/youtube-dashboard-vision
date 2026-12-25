import { useEffect, useState } from 'react';

const STORAGE_KEY = 'yt-font-size';
export const DEFAULT_FONT_SIZE = 16;
export const MIN_FONT_SIZE = 12;
export const MAX_FONT_SIZE = 28;
export const STEP = 2;

// Every modal uses this hook, so the chosen size must be shared between them and survive
// a restart. A module-level value plus listeners does that without a context provider.
const listeners = new Set();
const statusListeners = new Set();
let status = '';

// One announcement for both places a size can be changed (the sidebar and every dialog's
// header). App.jsx renders it in a single live region that stays outside the inert background.
function announce(message) {
  status = message;
  statusListeners.forEach(listener => listener(status));
}

const clamp = (value) => Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, value));

function readStored() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return typeof saved === 'number' ? clamp(saved) : DEFAULT_FONT_SIZE;
  } catch {
    return DEFAULT_FONT_SIZE;
  }
}

// The dashboard scales its content with this custom property. Modals keep using the pixel
// value directly, so one stored setting drives both. Set on module load as well, before the
// first render, or a saved size would flash at the default on startup.
function applyScale(value) {
  if (typeof document === 'undefined') return;
  document.documentElement.style.setProperty('--ui-scale', String(value / DEFAULT_FONT_SIZE));
}

let current = readStored();
applyScale(current);

function apply(next) {
  current = clamp(next);
  applyScale(current);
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
  const [fontSize, setFontSizeState] = useState(current);
  const [textSizeStatus, setTextSizeStatus] = useState(status);

  useEffect(() => {
    listeners.add(setFontSizeState);
    statusListeners.add(setTextSizeStatus);
    setFontSizeState(current);
    setTextSizeStatus(status);
    return () => {
      listeners.delete(setFontSizeState);
      statusListeners.delete(setTextSizeStatus);
    };
  }, []);

  // The boundary cases are announced too: a click at 12 or 28 changes nothing, so without a
  // message the button would feel broken to a screen-reader user.
  const increaseFont = () => {
    if (current >= MAX_FONT_SIZE) {
      announce(`Maximum text size is ${MAX_FONT_SIZE} pixels.`);
      return;
    }
    const next = Math.min(MAX_FONT_SIZE, current + STEP);
    apply(next);
    announce(`Text size ${next} pixels.`);
  };

  const decreaseFont = () => {
    if (current <= MIN_FONT_SIZE) {
      announce(`Minimum text size is ${MIN_FONT_SIZE} pixels.`);
      return;
    }
    const next = Math.max(MIN_FONT_SIZE, current - STEP);
    apply(next);
    announce(`Text size ${next} pixels.`);
  };

  const resetFont = () => {
    apply(DEFAULT_FONT_SIZE);
    announce(`Text size reset to ${DEFAULT_FONT_SIZE} pixels.`);
  };

  return { fontSize, increaseFont, decreaseFont, resetFont, textSizeStatus };
}
