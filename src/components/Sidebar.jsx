import { useEffect, useRef, useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import useFontSize from '../hooks/useFontSize';
import AddPlusIcon from './AddPlusIcon';

export default function Sidebar() {
  const ctx = useDashboard();
  const [menuOpen, setMenuOpen] = useState(false);
  const { fontSize, increaseFont, decreaseFont, resetFont } = useFontSize();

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

  return (
    <>
      <div className={`sidebar-overlay ${menuOpen ? 'active' : ''}`} onClick={() => setMenuOpen(false)} />
      {/* A labelled navigation landmark, so a screen reader announces the menu as one region.
          The emoji are decoration: they stay visible but are hidden from the accessible name. */}
      <nav id="mainMenu" className={`sidebar ${menuOpen ? 'open' : ''}`} aria-label="Dashboard menu">
        <button className="close-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu">✕</button>
        <h2><span aria-hidden="true">📺</span> YouTube</h2>
        <div className="sidebar-scroll" ref={scrollRef}>
          <button className="nav-item" onClick={nav(() => { ctx.setFilter('all'); ctx.setSearchQuery(''); window.scrollTo({ top: 0, behavior: 'smooth' }); })}><span aria-hidden="true">🏠</span> Home</button>
          <button className="nav-item" onClick={nav(() => { ctx.setFilter('favs'); ctx.setSearchQuery(''); })}><span aria-hidden="true">⭐</span> Favorites</button>
          <button className="nav-item" onClick={nav(() => { ctx.setFilter('recent'); ctx.setSearchQuery(''); })}><span aria-hidden="true">🕒</span> Recent</button>
          <button className="nav-item nav-reset" onClick={nav(() => ctx.setModalReset(true))}><span aria-hidden="true">🔄</span> Reset All</button>
          <div className="sidebar-section">
            <button className="nav-item" onClick={nav(() => ctx.setModalAdd(true))}><AddPlusIcon /> Add Channel</button>
            <button className="nav-item" onClick={nav(() => ctx.setModalNewCat(true))}><span aria-hidden="true">📋</span> New Category</button>
            {/* The visible label is "Manage" because "Manage Categories" needed more width than the
                menu has at large text sizes (see the --sidebar-width note in layout.css). The full
                name stays as the accessible name and the tooltip, and the modal repeats it. */}
            <button className="nav-item" title="Manage Categories" aria-label="Manage Categories" onClick={nav(() => ctx.setModalManageCats(true))}><span aria-hidden="true">📋</span> Manage</button>
            <button className="nav-item" onClick={nav(() => ctx.setModalNotes(true))}><span aria-hidden="true">📝</span> Notes</button>
            <button className="nav-item" onClick={nav(() => ctx.setModalColor(true))}><span aria-hidden="true">🎨</span> Accent Color</button>
            <button className="nav-item nav-export" onClick={nav(ctx.exportDashboard)}><span aria-hidden="true">💾</span> Export</button>
            <button className="nav-item nav-import" onClick={() => { document.getElementById('importFile').click(); }}><span aria-hidden="true">📥</span> Import</button>
            <input type="file" id="importFile" accept=".json" onChange={(e) => { ctx.importDashboard(e); setMenuOpen(false); }} style={{ display: 'none' }} />
          </div>
          {/* The visible text keeps ON/OFF; aria-pressed carries the state, so the accessible
              name can stay the same in both states instead of changing with it. */}
          <button
            className={`nav-item nav-vision ${ctx.visionMode ? 'active' : ''}`}
            aria-pressed={ctx.visionMode}
            aria-label="Vision mode"
            onClick={nav(() => ctx.setVisionMode(prev => !prev))}
          >
            <span aria-hidden="true">👁</span> Vision {ctx.visionMode ? 'ON' : 'OFF'}
          </button>
          <button className="nav-item nav-social" onClick={nav(() => ctx.setModalSocial(true))}>
            <span aria-hidden="true">🌐</span> Social Media
          </button>
        </div>
        <div className={`sidebar-footer ${moreBelow ? 'has-more' : ''}`}>
          <div className="sidebar-section text-size-section">
            <p className="text-size-label" id="textSizeLabel">Text size</p>
            <div className="text-size-controls" role="group" aria-labelledby="textSizeLabel">
              <button className="font-btn" onClick={decreaseFont} title="Decrease text size" aria-label="Decrease text size">A−</button>
              <button className="font-btn font-btn-reset" onClick={resetFont} title="Reset text size" aria-label="Reset text size">A</button>
              <button className="font-btn" onClick={increaseFont} title="Increase text size" aria-label="Increase text size">A+</button>
            </div>
          </div>
          <button className="nav-item nav-usage" onClick={nav(() => ctx.setModalUsage(true))}><span aria-hidden="true">❓</span> Usage</button>
        </div>
      </nav>
      <button id="menuToggle" className="menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Toggle menu" aria-expanded={menuOpen} aria-controls="mainMenu">☰</button>
    </>
  );
}
