import { useCallback } from 'react';
import useLocalStorage from './useLocalStorage';

export function useNotes() {
  const [notes, setNotes] = useLocalStorage('yt-notes', []);

  const saveNote = useCallback((noteData) => {
    const now = Date.now();
    setNotes(prev => {
      if (noteData.id) {
        return prev.map(n => n.id === noteData.id ? { ...n, title: noteData.title, content: noteData.content, updated: now } : n);
      }
      return [...prev, { id: 'note-' + now, title: noteData.title, content: noteData.content, created: now, updated: now }];
    });
  }, [setNotes]);

  const deleteNote = useCallback((id) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  }, [setNotes]);

  return { notes, setNotes, saveNote, deleteNote };
}
