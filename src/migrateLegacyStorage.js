/*
 * One-time upgrade path for the pre-React dashboard.
 *
 * The vanilla dashboard (dashboard.js) stored its data under unprefixed keys,
 * and stored `theme` / `accentColor` as raw strings instead of JSON. The React
 * app reads only `yt-*` keys through useLocalStorage, so without this step a
 * user upgrading in place would silently lose favorites, recent history,
 * custom channels, categories, notes, ordering, theme, and accent color.
 *
 * Rules:
 *  - Only fill a `yt-*` key that does not already exist, so current data wins.
 *  - Validate legacy values before adopting them; skip anything malformed.
 *  - Record a flag so this never runs twice.
 */

const MIGRATION_FLAG = 'yt-legacy-migrated';

const THEMES = ['dark', 'light', 'system'];

const LEGACY_KEYS = [
  { oldKey: 'favs', newKey: 'yt-favs', parse: parseJSON },
  { oldKey: 'recent', newKey: 'yt-recent', parse: parseJSON },
  { oldKey: 'customChannels', newKey: 'yt-customChannels', parse: parseJSON },
  { oldKey: 'removedChannels', newKey: 'yt-removedChannels', parse: parseJSON },
  // `channelOrder` is deliberately not migrated: the old app keyed it by grid position
  // ("grid_0", "grid_1", …) over the grids that happened to be rendered, while the React app
  // keys it by category. An index cannot be translated into a category key reliably (a filter
  // or an empty category shifts every index), so a translation would only produce a silently
  // wrong order. The old key is left untouched in storage.
  { oldKey: 'customCategories', newKey: 'yt-customCategories', parse: parseJSON },
  { oldKey: 'notes', newKey: 'yt-notes', parse: parseJSON },
  { oldKey: 'theme', newKey: 'yt-theme', parse: (raw) => THEMES.includes(raw) ? raw : undefined },
  { oldKey: 'accentColor', newKey: 'yt-accent', parse: parseAccent },
];

function parseJSON(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function parseAccent(raw) {
  return /^#[0-9a-fA-F]{3,8}$/.test(raw) ? raw : undefined;
}

export default function migrateLegacyStorage(storage = globalThis.localStorage) {
  try {
    if (!storage || storage.getItem(MIGRATION_FLAG)) return;

    for (const { oldKey, newKey, parse } of LEGACY_KEYS) {
      if (storage.getItem(newKey) !== null) continue;
      const raw = storage.getItem(oldKey);
      if (raw === null) continue;

      const value = parse(raw);
      if (value === undefined) continue;

      storage.setItem(newKey, JSON.stringify(value));
    }

    storage.setItem(MIGRATION_FLAG, 'true');
  } catch {
    // Storage unavailable or full — leave the app on its defaults.
  }
}
