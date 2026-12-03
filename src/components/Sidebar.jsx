import { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';

export default function Sidebar() {
  const ctx = useDashboard();
  const [menuOpen, setMenuOpen] = useState(false);

  const nav = (fn) => () => { fn(); setMenuOpen(false); };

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
        <button className="nav-item nav-usage" onClick={nav(() => ctx.setModalUsage(true))}>❓ Usage</button>
      </aside>
      <button id="menuToggle" className="menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Toggle menu">☰</button>
    </>
  );
}
