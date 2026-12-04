import { useEffect, useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import useFontSize from '../hooks/useFontSize';
import Modal from './Modal';

// Reset used to be one button that silently wiped everything, including every channel and
// category the user had added. It is now a menu: each row can be cleared on its own, nothing is
// pre-selected, and only the row that deletes all content asks for confirmation (with the counts).
export default function ResetModal() {
  const {
    modalReset, setModalReset, resetSections,
    favs, recent, notes, channelOrder, themeName, accentColor, visionMode,
    customCategories, customChannels,
  } = useDashboard();
  const { fontSize, increaseFont, decreaseFont, resetFont } = useFontSize();

  const [selected, setSelected] = useState([]);

  // Closed by Cancel, Escape or a click outside: start clean next time.
  useEffect(() => {
    if (!modalReset) setSelected([]);
  }, [modalReset]);

  // Only the user's own categories and channels can be deleted; built-in defaults (test/dev builds
  // only — the release build ships empty) are not affected, so they are not counted here.
  const removableCategories = customCategories.length;
  const removableChannels = customChannels.length;
  const nothingToReset = removableCategories === 0 && removableChannels === 0;
  const orderedCategories = Object.keys(channelOrder || {}).length;
  const hasContent = selected.includes('content');
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const contentCounts = `${plural(removableCategories, 'category', 'categories')}, ${plural(removableChannels, 'channel', 'channels')}`;

  const options = [
    { key: 'favorites', icon: '⭐', label: 'Favorites', detail: `${favs.length} favorite${favs.length === 1 ? '' : 's'}` },
    { key: 'recent', icon: '🕒', label: 'Recent history', detail: `${recent.length} channel${recent.length === 1 ? '' : 's'}` },
    { key: 'theme', icon: '🎨', label: 'Theme & accent color', detail: `${themeName} · ${accentColor}` },
    { key: 'notes', icon: '📝', label: 'Notes', detail: `${notes.length} note${notes.length === 1 ? '' : 's'}` },
    { key: 'order', icon: '↕', label: 'Channel order', detail: orderedCategories > 0 ? `${orderedCategories} categor${orderedCategories === 1 ? 'y' : 'ies'} reordered` : 'default order' },
    { key: 'vision', icon: '👁', label: 'Vision mode', detail: visionMode ? 'currently on' : 'currently off' },
    { key: 'font', icon: '🔤', label: 'Text size', detail: `${fontSize} px → 16 px` },
  ];
  const settingKeys = options.map(o => o.key);

  const toggle = (key) => setSelected(prev =>
    prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
  );

  const apply = () => {
    if (selected.length === 0) return;
    if (hasContent) {
      const ok = window.confirm(
        `Delete all ${plural(removableCategories, 'category', 'categories')} and ${plural(removableChannels, 'channel', 'channels')}? This cannot be undone.`
      );
      if (!ok) return;
    }
    resetSections(selected);
    setModalReset(false);
  };

  const primaryLabel = hasContent
    ? `Delete ${plural(removableCategories, 'category', 'categories')} and ${plural(removableChannels, 'channel', 'channels')}`
    : `Reset selected (${selected.length})`;

  return (
    <Modal open={modalReset} onClose={() => setModalReset(false)} label="Reset">
      <div className="usage-header">
        <h3>🔄 Reset</h3>
        <div className="usage-font-controls">
          <button className="font-btn" onClick={decreaseFont} title="Decrease text size" aria-label="Decrease text size">A−</button>
          <button className="font-btn font-btn-reset" onClick={resetFont} title="Reset text size" aria-label="Reset text size">A</button>
          <button className="font-btn" onClick={increaseFont} title="Increase text size" aria-label="Increase text size">A+</button>
        </div>
      </div>

      <p className="reset-hint">Choose what to reset. Nothing is selected until you tick it.</p>

      <div className="reset-quick">
        <button type="button" className="cat-action-btn" onClick={() => setSelected(settingKeys)}>Select all settings</button>
        <button type="button" className="cat-action-btn" onClick={() => setSelected([])} disabled={selected.length === 0}>Clear selection</button>
      </div>

      <div className="reset-list" style={{ fontSize }}>
        {options.map(opt => (
          <label className="reset-item" key={opt.key}>
            <input
              type="checkbox"
              checked={selected.includes(opt.key)}
              onChange={() => toggle(opt.key)}
            />
            <span className="reset-label">{opt.icon} {opt.label}</span>
            <span className="reset-detail">{opt.detail}</span>
          </label>
        ))}

        {/* Separated from the settings: this is the only row that removes content. */}
        <label className={`reset-item danger ${nothingToReset ? 'empty' : ''}`}>
          <input
            type="checkbox"
            checked={hasContent}
            disabled={nothingToReset}
            onChange={() => toggle('content')}
          />
          <span className="reset-label">🗂 Categories &amp; channels</span>
          <span className="reset-detail">
            {nothingToReset ? 'nothing to delete' : contentCounts}
          </span>
        </label>
      </div>

      <div className="modal-buttons">
        <button className="modal-btn modal-btn-secondary" onClick={() => setModalReset(false)}>Cancel</button>
        <button
          className={`modal-btn ${hasContent ? 'modal-btn-danger' : 'modal-btn-primary'}`}
          onClick={apply}
          disabled={selected.length === 0}
        >
          {primaryLabel}
        </button>
      </div>
    </Modal>
  );
}
