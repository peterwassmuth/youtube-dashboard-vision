import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { DEFAULT_CHANNELS } from '../data/channels';
import { showToast } from '../components/Toast';
import { useTheme } from '../hooks/useTheme';
import { useNotes } from '../hooks/useNotes';
import { useCategories } from '../hooks/useCategories';
import { useChannels } from '../hooks/useChannels';
import { getFontSize, setFontSize as applyFontSize, DEFAULT_FONT_SIZE } from '../hooks/useFontSize';
import { backupFileName, markExported } from '../hooks/lastExport';

const DashboardContext = createContext(null);

// A leading emoji/symbol is presentation only; the key is the name without it, lowercased.
// "🎵 Music" and "music" are therefore the same category as far as storage goes.
const EMOJI_PREFIX = /^[^\p{L}\p{N}]+/u;

// Export format version. Backups written before this key existed have no version and are
// still imported as-is; a higher number means the file came from a newer app that may use
// fields this build would silently drop, so it is refused instead of half-imported.
export const EXPORT_VERSION = 1;

// A backup replaces working data, so a file that is only partly recognisable is refused before
// anything is written. Applying field by field used to store whatever passed a shallow check —
// a channel with no name, for instance — and the dashboard then failed to render that category.
// A field that is absent is still left untouched (older backups lack some), but a field that is
// present has to fit; unknown extra fields stay ignored, and the version field covers new ones.
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isStringArray = (value) => Array.isArray(value) && value.every(item => typeof item === 'string');
const isChannel = (value) => isObject(value) &&
  typeof value.id === 'string' && typeof value.name === 'string' && typeof value.category === 'string';
const isCategory = (value) => isObject(value) && typeof value.key === 'string' && typeof value.name === 'string' &&
  (!('color' in value) || (typeof value.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.color)));
const isNote = (value) => isObject(value) && typeof value.id === 'string';
const isOrderMap = (value) => isObject(value) && Object.values(value).every(isStringArray);

const BACKUP_FIELDS = [
  ['favs', isStringArray],
  ['recent', isStringArray],
  ['removedChannels', isStringArray],
  ['customChannels', (value) => Array.isArray(value) && value.every(isChannel)],
  ['customCategories', (value) => Array.isArray(value) && value.every(isCategory)],
  ['notes', (value) => Array.isArray(value) && value.every(isNote)],
  ['channelOrder', isOrderMap],
];

// Every top-level field exportDashboard writes. At least one of them has to be present for the
// file to count as a backup at all: a JSON document with none of these keys (or an old file whose
// keys were all renamed) used to pass the check below without testing anything, so the app said
// "Dashboard imported!" and changed nothing.
const BACKUP_KEYS = [...BACKUP_FIELDS.map(([field]) => field), 'theme', 'accentColor', 'fontSize', 'visionMode'];

function isBackupData(data) {
  return BACKUP_FIELDS.every(([field, isValid]) => !(field in data) || isValid(data[field]));
}

function hasBackupFields(data) {
  return BACKUP_KEYS.some(key => key in data);
}

export function categoryKeyFromName(name) {
  const stripped = name.replace(EMOJI_PREFIX, '').trim();
  return (stripped || name.trim()).toLowerCase();
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
}

export function DashboardProvider({ children }) {
  // Domain hooks
  const themeState = useTheme();
  const notesState = useNotes();
  const categoriesState = useCategories();
  const channelsState = useChannels();

  const {
    favs, setFavs, recent, setRecent,
    customChannels, setCustomChannels,
    removedChannels, setRemovedChannels,
    channelOrder, setChannelOrder,
    allChannels, toggleFav, watch, removeChannel, addChannel,
  } = channelsState;

  const { setCustomCategories } = categoriesState;

  // UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalAdd, setModalAdd] = useState(false);
  const [modalColor, setModalColor] = useState(false);
  const [modalNewCat, setModalNewCat] = useState(false);
  const [modalManageCats, setModalManageCats] = useState(false);
  const [modalCategoryColor, setModalCategoryColor] = useState(null);
  const [modalNotes, setModalNotes] = useState(false);
  const [modalUsage, setModalUsage] = useState(false);
  const [modalReset, setModalReset] = useState(false);
  const [modalSocial, setModalSocial] = useState(false);

  // Cross-domain: rename category
  // Returns 'ok', 'exists' (name already taken) or 'builtin' (the category is not stored here).
  const renameCategory = useCallback((oldKey, newName) => {
    // Only a leading emoji/symbol counts as the emoji prefix. Letters and digits belong to the
    // name: the old /^[^a-z]+/ also swallowed capitals, so renaming to "Melody" produced
    // emoji "M" + name "elody".
    const prefixMatch = newName.match(EMOJI_PREFIX);
    const stripped = newName.replace(EMOJI_PREFIX, '').trim();
    const cleanName = stripped || newName.trim();
    const emoji = stripped && prefixMatch ? prefixMatch[0].trim() : '';
    const newKey = cleanName.toLowerCase();

    // Built-in categories live in src/data/channels.js and are not persisted anywhere, so a
    // rename used to look saved but was gone on reload, while customChannels had already been
    // moved to a key no category rendered. Refuse instead of silently losing the channels.
    const target = categoriesState.allCategories.find(c => c.key === oldKey);
    if (target && !target.custom) return 'builtin';

    // Two categories sharing a key would list the same channels twice and be impossible to
    // rename or delete separately, so a clashing name is refused. The visible name is compared
    // too, because a built-in category's key and title can differ ("🛸 UFO / Disclosure" is
    // stored as "ufo disclosure"); a key-only check allowed a second section with an identical
    // title.
    if (categoriesState.allCategories.some(c =>
      c.key !== oldKey && (c.key === newKey || categoryKeyFromName(c.name) === newKey)
    )) return 'exists';

    setCustomCategories(prev => prev.map(c => {
      if (c.key === oldKey) return { ...c, name: cleanName, emoji, key: newKey };
      return c;
    }));
    setCustomChannels(prev => prev.map(ch => {
      if (ch.category === oldKey) return { ...ch, category: newKey };
      return ch;
    }));
    // The saved order is keyed by category, so it has to follow the new key. Without this the
    // user's arrangement silently fell back to insertion order and the old key stayed behind.
    setChannelOrder(prev => {
      if (!(oldKey in prev)) return prev;
      const { [oldKey]: moved, ...rest } = prev;
      return { ...rest, [newKey]: moved };
    });
    return 'ok';
  }, [categoriesState.allCategories, setCustomCategories, setCustomChannels, setChannelOrder]);

  // Cross-domain: optional per-category title color. Stored on the category object itself, so a
  // rename keeps it, delete drops it, and export/import/Reset All already carry it without new
  // keys. An empty value removes the field and the title falls back to the accent.
  const setCategoryColor = useCallback((key, color) => {
    if (color && !/^#[0-9a-fA-F]{6}$/.test(color)) return;
    setCustomCategories(prev => prev.map(c => {
      if (c.key !== key) return c;
      if (!color) {
        const { color: _removed, ...rest } = c;
        return rest;
      }
      return { ...c, color };
    }));
  }, [setCustomCategories]);

  // Cross-domain: delete category
  const deleteCategory = useCallback((cat, count) => {
    const msg = `Delete "${cat.name.trim()}"` + (count > 0 ? ` and its ${count} channel(s)` : '') + '?';
    if (!window.confirm(msg)) return;

    const channelIds = customChannels.filter(c => c.category === cat.key).map(c => c.id);
    setCustomChannels(prev => prev.filter(c => c.category !== cat.key));
    setFavs(prev => prev.filter(f => !channelIds.includes(f)));
    setCustomCategories(prev => prev.filter(c => c.key !== cat.key));
    // Drop the deleted category's saved order instead of leaving a key that a future category
    // with the same name would inherit.
    setChannelOrder(prev => {
      if (!(cat.key in prev)) return prev;
      const next = { ...prev };
      delete next[cat.key];
      return next;
    });
  }, [customChannels, setCustomChannels, setFavs, setCustomCategories, setChannelOrder]);

  // Drag & drop
  const handleDrop = useCallback((draggedId, targetId, categoryKey) => {
    setChannelOrder(prev => {
      const catChannels = [
        ...DEFAULT_CHANNELS.filter(c => !removedChannels.includes(c.id) && c.category === categoryKey).map(c => c.id),
        ...customChannels.filter(c => c.category === categoryKey).map(c => c.id),
      ];
      const order = prev[categoryKey];
      const currentOrder = order ? order.filter(id => catChannels.includes(id)) : catChannels;
      catChannels.forEach(id => { if (!currentOrder.includes(id)) currentOrder.push(id); });

      const fromIdx = currentOrder.indexOf(draggedId);
      const toIdx = currentOrder.indexOf(targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;

      const newOrder = [...currentOrder];
      newOrder.splice(fromIdx, 1);
      newOrder.splice(toIdx, 0, draggedId);

      return { ...prev, [categoryKey]: newOrder };
    });
  }, [removedChannels, customChannels, setChannelOrder]);

  // Sort channels by saved order
  const getOrderedChannels = useCallback((categoryKey) => {
    const catChannels = allChannels.filter(c => c.category === categoryKey);
    const order = channelOrder[categoryKey];
    if (!order) return catChannels;
    const sorted = [];
    order.forEach(id => {
      const ch = catChannels.find(c => c.id === id);
      if (ch) sorted.push(ch);
    });
    catChannels.forEach(ch => {
      if (!sorted.includes(ch)) sorted.push(ch);
    });
    return sorted;
  }, [allChannels, channelOrder]);

  // A removed or renamed channel leaves its old name behind in the history. Counting or printing
  // those would show channels that no longer exist, so the history is filtered through the current
  // channel list wherever it is displayed. What is stored is left untouched, so a channel that
  // comes back (re-added, renamed back) also comes back in the history.
  const channelNames = useMemo(() => new Set(allChannels.map(c => c.name)), [allChannels]);
  const recentVisible = useMemo(() => recent.filter(name => channelNames.has(name)), [recent, channelNames]);

  // Filter channels
  const filteredCategories = useMemo(() => categoriesState.allCategories.map(cat => {
    const channels = getOrderedChannels(cat.key);
    if (filter === 'favs') {
      return { ...cat, channels: channels.filter(c => favs.includes(c.id)) };
    }
    if (filter === 'recent') {
      return { ...cat, channels: channels.filter(c => recent.includes(c.name)) };
    }
    return { ...cat, channels };
  }).filter(cat => {
    if (filter !== 'all' && cat.channels.length === 0) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return cat.channels.some(c => c.name.toLowerCase().includes(q) || c.category.includes(q)) ||
           cat.name.toLowerCase().includes(q);
  }), [categoriesState.allCategories, getOrderedChannels, filter, favs, recent, searchQuery]);

  // Export
  // The file name carries the date, so a new backup does not overwrite the previous one in the
  // download folder. The time of the export is remembered for the Usage modal.
  const exportDashboard = () => {
    const exportedAt = new Date();
    const data = { version: EXPORT_VERSION, favs, recent, theme: themeState.theme, accentColor: themeState.accentColor, fontSize: getFontSize(), customChannels, removedChannels, customCategories: categoriesState.customCategories, notes: notesState.notes, channelOrder, visionMode: themeState.visionMode };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = backupFileName(exportedAt);
    a.click();
    URL.revokeObjectURL(url);
    markExported(exportedAt);
    showToast('Backup downloaded!', '💾');
  };

  // Import
  const importDashboard = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        /* Validate data types before storing to prevent state corruption */
        if (typeof data !== 'object' || data === null || Array.isArray(data)) {
          showToast('Invalid backup format', '⚠️');
          return;
        }
        if (typeof data.version === 'number' && data.version > EXPORT_VERSION) {
          showToast('Backup is from a newer version', '⚠️');
          return;
        }
        // A file with none of this app's fields is refused before validation, with a message
        // that says it was not recognised instead of claiming a successful import.
        if (!hasBackupFields(data)) {
          showToast('Not a YouTube Dashboard backup — nothing was changed', '⚠️');
          return;
        }
        // Refuse the whole file rather than applying the fields that happen to be valid: a
        // half-restored dashboard is harder to recover from than an untouched one.
        if (!isBackupData(data)) {
          showToast('Backup file is damaged — nothing was changed', '⚠️');
          return;
        }
        if (Array.isArray(data.favs)) setFavs(data.favs);
        if (Array.isArray(data.recent)) setRecent(data.recent);
        if (typeof data.theme === 'string' && ['dark','light','system'].includes(data.theme)) themeState.setTheme(data.theme);
        if (typeof data.accentColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(data.accentColor)) themeState.setAccentColor(data.accentColor);
        if (Array.isArray(data.customChannels)) setCustomChannels(data.customChannels);
        if (Array.isArray(data.removedChannels)) setRemovedChannels(data.removedChannels);
        if (Array.isArray(data.customCategories)) setCustomCategories(data.customCategories);
        if (Array.isArray(data.notes)) notesState.setNotes(data.notes);
        if (data.channelOrder && typeof data.channelOrder === 'object' && !Array.isArray(data.channelOrder)) setChannelOrder(data.channelOrder);
        if (typeof data.visionMode === 'boolean') themeState.setVisionMode(data.visionMode);
        // Older backups have no fontSize; those keep the current size instead of resetting it.
        if (typeof data.fontSize === 'number') applyFontSize(data.fontSize);
        showToast('Dashboard imported!', '📥');
      } catch {
        showToast('Invalid backup file', '⚠️');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Reset — one section at a time, chosen in ResetModal, so a tick only touches its own data.
  // 'content' is the only destructive key: the modal confirms it (with the counts) before calling
  // this, and nothing here runs unless the key was actually selected.
  const resetSections = (keys) => {
    const chosen = new Set(keys);
    if (chosen.has('favorites')) setFavs([]);
    if (chosen.has('recent')) setRecent([]);
    if (chosen.has('theme')) { themeState.setTheme('dark'); themeState.setAccentColor('#ff0000'); }
    if (chosen.has('notes')) notesState.setNotes([]);
    if (chosen.has('order')) setChannelOrder({});
    if (chosen.has('vision')) themeState.setVisionMode(false);
    if (chosen.has('font')) applyFontSize(DEFAULT_FONT_SIZE);
    if (chosen.has('content')) {
      setCustomChannels([]);
      setCustomCategories([]);
      channelsState.setRemovedChannels([]);
    }
    showToast(chosen.has('content') ? 'Dashboard cleared!' : 'Reset done!', '🔄');
  };

  const totalChannels = allChannels.length;
  const totalCategories = categoriesState.allCategories.length;

  const value = {
    // Theme
    ...themeState,
    // Notes
    ...notesState,
    // Categories
    ...categoriesState,
    // Channels
    ...channelsState,
    // Recent history limited to channels that still exist (display only)
    recentVisible,
    // UI state
    searchQuery, setSearchQuery, filter, setFilter,
    // Modals
    modalAdd, setModalAdd, modalColor, setModalColor,
    modalNewCat, setModalNewCat, modalManageCats, setModalManageCats,
    modalCategoryColor, setModalCategoryColor,
    modalNotes, setModalNotes, modalUsage, setModalUsage, modalReset, setModalReset,
    modalSocial, setModalSocial,
    // Cross-domain
    renameCategory, deleteCategory, setCategoryColor,
    // Drag & drop
    handleDrop, getOrderedChannels,
    // Filtered
    filteredCategories,
    // Counts
    totalChannels, totalCategories,
    // Global actions
    exportDashboard, importDashboard, resetSections,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}
