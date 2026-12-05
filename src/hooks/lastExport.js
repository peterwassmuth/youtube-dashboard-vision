// When a backup file was last written on this machine. This describes a file on disk, not the
// dashboard, so it is deliberately not part of Export/Import and Reset All leaves it alone:
// importing an old backup on a new machine must not claim a backup has been made here.
const STORAGE_KEY = 'yt-last-export';

const pad = (value) => String(value).padStart(2, '0');

// A date in the file name keeps every day's backup in the download folder instead of
// overwriting yesterday's. Two exports on the same day get a suffix from the browser.
export function backupFileName(date = new Date()) {
  return `youtube-dashboard-backup-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}

export function getLastExport() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return typeof saved === 'string' && !Number.isNaN(Date.parse(saved)) ? saved : null;
  } catch {
    return null;
  }
}

export function markExported(date = new Date()) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(date.toISOString()));
  } catch {
    // Storage full or unavailable — the backup file itself was still written
  }
}

// Locale date and time, or null when there is no usable timestamp. The Usage modal shows this
// as text, so the person can see whether a backup exists at all.
export function formatLastExport(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}
