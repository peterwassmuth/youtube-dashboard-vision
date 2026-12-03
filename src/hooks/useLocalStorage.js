import { useState, useEffect } from 'react';

export default function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      const current = localStorage.getItem(key);
      const next = JSON.stringify(value);
      if (current !== next) localStorage.setItem(key, next);
    } catch {
      // Storage full or unavailable
    }
  }, [key, value]);

  return [value, setValue];
}
