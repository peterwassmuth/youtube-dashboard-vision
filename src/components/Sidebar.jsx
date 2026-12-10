import { useEffect, useRef, useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import useFontSize, { DEFAULT_FONT_SIZE, MAX_FONT_SIZE, MIN_FONT_SIZE, STEP } from '../hooks/useFontSize';

export default function Sidebar() {
  const ctx = useDashboard();
  const [menuOpen, setMenuOpen] = useState(false);
  const { fontSize, increaseFont, decreaseFont, resetFont } = useFontSize();
  const [textSizeStatus, setTextSizeStatus] = useState('');

  // The text-size controls and Usage sit in a fixed footer outside the scrolling item list, so
  // they can never be pushed below the window edge. The fade above the footer only appears while
  // items are still hidden below the visible part of the list; it is purely decorative, which is
  // why the scrollbar (not the fade) remains the actual indicator.
  const scrollRef = useRef(null);
  const [moreBelow, setMoreBelow] = useState(false);

  useEffect(() => {
    const list = scrollRef.current;
    if (!list) return;
    const update = () => {
      setMoreBelow(list.scrollHeight - list.scrollTop - list.clientHeight > 1);
    };
    update();
    list.addEventListener('scroll', update, { passive: true });
    // The list's own box does not change when the text size makes the items taller, so
    // ResizeObserver alone is not enough; the effect re-runs on a size change instead.
    const observer = new ResizeObserver(update);
    observer.observe(list);
    return () => {
      list.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [fontSize, menuOpen]);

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
        <div className="sidebar-scroll" ref={scrollRef}>
          <button className="nav-item" onClick={nav(() => { ctx.setFilter('all'); ctx.setSearchQuery(''); window.scrollTo({ top: 0, behavior: 'smooth' }); })}>🏠 Home</button>
          <button className="nav-item" onClick={nav(() => { ctx.setFilter('favs'); ctx.setSearchQuery(''); })}>⭐ Favorites</button>
          <button className="nav-item" onClick={nav(() => { ctx.setFilter('recent'); ctx.setSearchQuery(''); })}>🕒 Recent</button>
          <button className="nav-item nav-reset" onClick={nav(() => ctx.setModalReset(true))}>🔄 Reset All</button>
          <div className="sidebar-section">
            <button className="nav-item" onClick={nav(() => ctx.setModalAdd(true))}>➕ Add Channel</button>
            <button className="nav-item" onClick={nav(() => ctx.setModalNewCat(true))}>📋 New Category</button>
            {/* The visible label is "Manage" because "Manage Categories" needed more width than the
                menu has at large text sizes (see the --sidebar-width note in layout.css). The full
                name stays as the accessible name and the tooltip, and the modal repeats it. */}
            <button className="nav-item" title="Manage Categories" aria-label="Manage Categories" onClick={nav(() => ctx.setModalManageCats(true))}>📋 Manage</button>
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
        </div>
        <div className={`sidebar-footer ${moreBelow ? 'has-more' : ''}`}>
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
        </div>
      </aside>
      <button id="menuToggle" className="menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Toggle menu">☰</button>
    </>
  );
}
