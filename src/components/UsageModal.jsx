import useFontSize from '../hooks/useFontSize';
import { useDashboard } from '../context/DashboardContext';
import { getLastExport, formatLastExport } from '../hooks/lastExport';
import Modal from './Modal';
import AddPlusIcon from './AddPlusIcon';

const SECTIONS = [
  {
    icon: '🏠',
    title: 'Home',
    description: 'Shows all your channels organized by category. This is the default view when you open the dashboard.',
    usage: 'Click this button to return to the full channel list at any time.'
  },
  {
    icon: '⭐',
    title: 'Favorites',
    description: 'Shows only channels you have marked as favorites. Useful for quick access to your most-watched channels.',
    usage: 'To favorite a channel, click the ☆ star icon on any channel card. Click again to unfavorite. Then click this button to see only your favorites.'
  },
  {
    icon: '🕒',
    title: 'Recent',
    description: 'Shows channels you have recently visited. Every channel you click is remembered, newest first.',
    usage: 'Click any channel to visit it on YouTube — it will automatically appear in your Recent list. Click this button to filter only recent channels.'
  },
  {
    icon: '🔄',
    title: 'Reset All',
    description: 'Opens a menu where you choose exactly what to reset: favorites, recent history, theme and accent color, notes, channel order, Vision mode or text size. Nothing is pre-selected, and your channels and categories are only deleted if you tick that box yourself.',
    usage: 'Tick the parts you want to reset and click "Reset selected". Only the Categories & channels box is permanent — it asks for confirmation and shows how many categories and channels will be deleted. ⚠️ Use Export first if you want a backup!'
  },
  {
    icon: <AddPlusIcon />,
    title: 'Add Channel',
    description: 'Add a new YouTube channel to your dashboard. The app will try to automatically fetch the channel name and profile picture. The fetch goes through public proxy services (allorigins.win, corsproxy.io, codetabs.com, tried in turn), so the channel URL leaves your computer; if you enter the details manually, no proxy is used.',
    usage: 'Click this button, paste a YouTube channel URL (e.g. https://www.youtube.com/@channelname), select a category, and click Add. If auto-fetch fails, you can enter the details manually.'
  },
  {
    icon: '📋',
    title: 'New Category',
    description: 'Create a new category to organize your channels. Categories appear as sections on the main page.',
    usage: 'Click this button, enter a category name (e.g. "Gaming"), optionally pick an emoji from the in-app list (or paste your own), and click Create.'
  },
  {
    icon: '📋',
    title: 'Manage Categories',
    description: 'Rename, recolor or delete your own categories. Each custom category can have its own title color, which tints the category heading and its underline while channel cards keep the dashboard accent. Built-in categories cannot be renamed, recolored or deleted, because they ship with the dashboard.',
    usage: 'Click this button to see all categories and how many channels each one has. Use the round color swatch beside Rename to choose a title color from 10 presets or any custom color — changes apply immediately, and "Use default color" returns to the dashboard accent. Rename changes the name, and Delete removes the category together with its channels. With 👁 Vision Mode on, every category title uses the blue accent, but your chosen color is saved and returns when Vision Mode is turned off.'
  },
  {
    icon: '📝',
    title: 'Notes',
    description: 'Create, edit, and delete personal notes. Useful for saving links, reminders, or any text you want to keep handy.',
    usage: 'Click this button, then click "+ New Note" to create a note. Click an existing note to edit it, or use the Delete button to remove it.'
  },
  {
    icon: '🎨',
    title: 'Accent Color',
    description: 'Change the accent color of the entire dashboard. Choose from 15 preset colors or pick any custom color you like.',
    usage: 'Click this button, then click a color swatch to apply it instantly. Use the custom color picker for any color. Click Reset to return to the default red.'
  },
  {
    icon: '💾',
    title: 'Export',
    description: 'Downloads a backup file (JSON) of your entire dashboard — including favorites, recent history, notes, channels and categories, channel order, theme, accent color, Vision mode, and text size.',
    usage: 'Click this button to download a backup file named with the date, for example "youtube-dashboard-backup-2026-12-04.json", to your computer. Each day gets its own file, so an older backup is not overwritten. Keep these files safe!'
  },
  {
    icon: '📥',
    title: 'Import',
    description: 'Restores your dashboard from a previously exported backup file. This replaces your current data with the data from the file. A file that is not a complete backup is refused, and your current data is left exactly as it was.',
    usage: 'Click this button, select a .json backup file from your computer, and your dashboard will be restored. ⚠️ This will overwrite your current data.'
  },
  {
    icon: '👁',
    title: 'Vision Mode (ON/OFF)',
    description: 'A high-contrast accessibility mode designed for users with color vision deficiency (colorblindness), low vision, or anyone who prefers a clearer interface. When activated, the accent color changes from red to blue (visible for all types of colorblindness), danger buttons get striped patterns instead of relying on red alone, error messages show warning icons and dashed borders, remove buttons become always visible with orange color, and all interactive elements get thicker borders and stronger focus outlines.',
    usage: 'Click "👁 Vision ON" or "👁 Vision OFF" in the sidebar to toggle the mode. The button shows the current state. Works with both dark and light themes. Your preference is saved automatically and included in Export/Import backups.'
  },
  {
    icon: '🌐',
    title: 'Social Media',
    description: 'Provides quick access to the supported social media and video platforms through your default web browser: Facebook, X (Twitter), Instagram, TikTok, YouTube, Rumble, Odysee, Vimeo, Twitch, Dailymotion, Reddit, Discord, Threads, LinkedIn and Bluesky.',
    usage: 'Click "🌐 Social Media" below Vision in the sidebar, then click the platform you want to visit. The platform\'s official website opens in your default web browser, outside the app, and the dashboard stays open.'
  },
  {
    icon: '🔤',
    title: 'Text size (A− / A / A+)',
    description: 'Changes the size of the dashboard text — the app title, category headings, channel names, the Recent line and the welcome screen — and of the text inside every modal. One saved size is used everywhere and is included in Export/Import.',
    usage: 'Use A− and A+ in the sidebar between Vision and Usage. A resets the size to 16 px, and at the smallest or largest size the status is announced instead of changing anything. The same buttons also sit at the top of every modal.'
  },
  // Header controls sit after the sidebar items so the list above follows the menu top to bottom.
  {
    icon: '☀️',
    title: 'Theme Toggle',
    description: 'Choose dark mode (🌙), light mode (☀️) or follow the system setting (🖥️). Found in the top-right header area, not in the sidebar.',
    usage: 'Click the icon in the header to cycle: dark → light → follow system → dark. The tooltip shows the current mode and what a click gives you. Your choice is saved automatically and included in Export/Import.'
  },
  {
    icon: '🔍',
    title: 'Search',
    description: 'Search your categories: type a channel name, a category name or a keyword and every matching category is shown. Found in the top-right header area, not in the sidebar.',
    // Filtering happens at category level, so a match shows the whole category instead of
    // hiding cards; the text has to say so.
    usage: 'Type a channel name or a category keyword in the search field. A category is shown if any of its channels matches, and the whole category is displayed — filtering happens at category level, so no cards are hidden.'
  },
];

export default function UsageModal() {
  const { modalUsage, setModalUsage } = useDashboard();
  // Type sizes come from the shared dialog scale in modals.css; only the actions live here.
  const { increaseFont, decreaseFont, resetFont } = useFontSize();
  // Read on every open, so the line is current after an export.
  const lastBackup = formatLastExport(getLastExport());

  return (
    <Modal open={modalUsage} onClose={() => setModalUsage(false)} label="How to Use This Dashboard">
      <div className="usage-header">
        <h3>❓ How to Use This Dashboard</h3>
        <div className="usage-font-controls">
          <button className="font-btn" onClick={decreaseFont} title="Decrease text size" aria-label="Decrease text size">A−</button>
          <button className="font-btn font-btn-reset" onClick={resetFont} title="Reset text size" aria-label="Reset text size">A</button>
          <button className="font-btn" onClick={increaseFont} title="Increase text size" aria-label="Increase text size">A+</button>
        </div>
      </div>

      <p className="usage-intro">
        Welcome! This guide explains every button and feature in the sidebar.
        Use the <strong>A− / A / A+</strong> buttons above, or the Text size controls in the sidebar, to
        adjust text size for better readability.
      </p>
      <div className="vision-info">
        <strong>👁 Accessibility: Vision Mode</strong>
        If you have difficulty distinguishing colors or prefer a clearer interface, enable <strong>Vision Mode</strong> in the sidebar. It adds strong borders, dashed patterns, striped danger indicators, and text labels — so no information depends on color alone. Designed for protanopia, deuteranopia, tritanopia, achromatopsia, and everyone in between.
      </div>

      <div className="usage-sections">
        {SECTIONS.map((s, i) => (
          <div className="usage-item" key={i}>
            <div className="usage-item-header">
              <span className="usage-icon">{s.icon}</span>
              <span className="usage-title">{s.title}</span>
            </div>
            <p className="usage-desc">{s.description}</p>
            {s.title === 'Export' && (
              <p className="usage-backup-status">
                💾 {lastBackup
                  ? `Last backup from this app: ${lastBackup}.`
                  : 'No backup has been exported from this app yet.'}
              </p>
            )}
            <p className="usage-how"><strong>How to use:</strong> {s.usage}</p>
          </div>
        ))}
      </div>

      <div className="usage-footer">
        <div className="usage-shortcuts">
          <h4>⌨️ Keyboard Shortcuts</h4>
          <ul>
            <li><kbd>Esc</kbd> — Close any open modal/dialog</li>
            <li><kbd>Tab</kbd> / <kbd>Shift + Tab</kbd> — Move between buttons, favorite stars, remove buttons and reorder handles; press <kbd>Enter</kbd> or <kbd>Space</kbd> to activate (on a reorder handle, use <kbd>↑</kbd> / <kbd>↓</kbd> to move the card)</li>
          </ul>
        </div>

        <div className="usage-tips">
          <h4>💡 Tips</h4>
          <ul>
            <li>Drag the ⠿ handle on channel cards to reorder them within a category, or focus the handle and press <kbd>↑</kbd> / <kbd>↓</kbd></li>
            <li>The ✕ button on channel cards removes them (appears on hover or keyboard focus)</li>
            <li>Click any channel image or name to open it on YouTube</li>
            <li>Use <strong>Export</strong> regularly to keep a safe backup of your data</li>
            <li>Your data is stored locally in your browser. The exception is Add Channel: when it fetches a channel automatically, that channel URL is sent to public proxy services (allorigins.win, corsproxy.io, codetabs.com) so the page can be read; entering the details manually avoids it</li>
          </ul>
        </div>
      </div>

      <div className="modal-buttons">
        <button className="modal-btn modal-btn-primary" onClick={() => setModalUsage(false)}>
          Close
        </button>
      </div>
    </Modal>
  );
}
