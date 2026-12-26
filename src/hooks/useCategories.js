import { useCallback, useMemo } from 'react';
import useLocalStorage from './useLocalStorage';
import { DEFAULT_CATEGORIES } from '../data/channels';
import { showToast } from '../components/Toast';

export function useCategories() {
  const [customCategories, setCustomCategories] = useLocalStorage('yt-customCategories', []);

  const allCategories = useMemo(() => [
    ...DEFAULT_CATEGORIES,
    ...customCategories.map(c => ({ id: c.key, name: c.emoji ? `${c.emoji} ${c.name}` : c.name, key: c.key, custom: true, color: c.color })),
  ], [customCategories]);

  const addCategory = useCallback((cat) => {
    showToast(`Category "${cat.name}" created!`, '📋');
    setCustomCategories(prev => [...prev, cat]);
  }, [setCustomCategories]);

  return { customCategories, setCustomCategories, allCategories, addCategory };
}
