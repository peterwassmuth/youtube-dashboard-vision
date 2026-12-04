import { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import useFontSize, { DEFAULT_FONT_SIZE, MAX_FONT_SIZE, MIN_FONT_SIZE, STEP } from '../hooks/useFontSize';

export default function Sidebar() {
  const ctx = useDashboard();
  const [menuOpen, setMenuOpen] = useState(false);
  const { fontSize, increaseFont, decreaseFont, resetFont } = useFontSize();
  const [textSizeStatus, setTextSizeStatus] = useState('');

  const nav = (fn) => () => { fn(); setMenuOpen(false); };

  // Announce the new size, including the boundary cases: a click at 12 or 28 changes nothing,
  // so without a message the button would feel broken to a screen-reader user.
  const decreaseTextSize = () => {
    if (fontSize <= MIN_FONT_SIZE) {
      setTextSizeStatus(`Minimum text size is ${MIN_FONT_SIZE} pixels.`);
      return;
    }
    decreaseFont();
    setTextSizeStatus(`Text size ${Math.max(MIN_FONT_SIZE, fontSize - STEP)} pixels.`);
  };

  const increaseTextSize = () => {
    if (fontSize >= MAX_FONT_SIZE) {
      setTextSizeStatus(`Maximum text size is ${MAX_FONT_SIZE} pixels.`);
      return;
    }
    increaseFont();
    setTextSizeStatus(`Text size ${Math.min(MAX_FONT_SIZE, fontSize + STEP)} pixels.`);
  };

  const resetTextSize = () => {
    resetFont();
    setTextSizeStatus(`Text size reset to ${DEFAULT_FONT_SIZE} pixels.`);
  };

  return (
    <>
      <div className={`sidebar-overlay ${menuOpen ? 'active' : ''}`} onClick={() => setMenuOpen(false)} />
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <button className="close-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu">✕</button>
        <h2>📺 YouTube</h2>
        <button className="nav-item" onClick={nav(() => { ctx.setFilter('all'); ctx.setSearchQuery(''); window.scrollTo({ top: 0, behavior: 'smooth' }); })}>🏠 Home</button>
        <button className="nav-item" onClick={nav(() => { ctx.setFilter('favs'); ctx.setSearchQuery(''); })}>⭐ Favorites</button>
        <button className="nav-item" onClick={nav(() => { ctx.setFilter('recent'); ctx.setSearchQuery(''); })}>🕒 Recent</button>
        <button className="nav-item nav-reset" onClick={nav(() => ctx.setModalReset(true))}>🔄 Reset All</button>
        <div className="sidebar-section">
          <button className="nav-item" onClick={nav(() => ctx.setModalAdd(true))}>➕ Add Channel</button>
          <button className="nav-item" onClick={nav(() => ctx.setModalNewCat(true))}>📋 New Category</button>
          <button className="nav-item" onClick={nav(() => ctx.setModalManageCats(true))}>📋 Manage Categories</button>
          <button className="nav-item" onClick={nav(() => ctx.setModalNotes(true))}>📝 Notes</button>
          <button className="nav-item" onClick={nav(() => ctx.setModalColor(true))}>🎨 Accent Color</button>
          <button className="nav-item nav-export" onClick={nav(ctx.exportDashboard)}>💾 Export</button>
          <button className="nav-item nav-import" onClick={() => { document.getElementById('importFile').click(); }}>📥 Import</button>
          <input type="file" id="importFile" accept=".json" onChange={(e) => { ctx.importDashboard(e); setMenuOpen(false); }} style={{ display: 'none' }} />
        </div>
        <button
          className={`nav-item nav-vision ${ctx.visionMode ? 'active' : ''}`}
          aria-pressed={ctx.visionMode}
          onClick={nav(() => ctx.setVisionMode(prev => !prev))}
        >
          👁 Vision {ctx.visionMode ? 'ON' : 'OFF'}
        </button>
        <div className="sidebar-section text-size-section">
          <p className="text-size-label" id="textSizeLabel">Text size</p>
          <div className="text-size-controls" role="group" aria-labelledby="textSizeLabel">
            <button className="font-btn" onClick={decreaseTextSize} title="Decrease text size" aria-label="Decrease text size">A−</button>
            <button className="font-btn font-btn-reset" onClick={resetTextSize} title="Reset text size" aria-label="Reset text size">A</button>
            <button className="font-btn" onClick={increaseTextSize} title="Increase text size" aria-label="Increase text size">A+</button>
          </div>
          <p className="sr-only" role="status">{textSizeStatus}</p>
        </div>
        <button className="nav-item nav-usage" onClick={nav(() => ctx.setModalUsage(true))}>❓ Usage</button>
      </aside>
      <button id="menuToggle" className="menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Toggle menu">☰</button>
    </>
  );
}
