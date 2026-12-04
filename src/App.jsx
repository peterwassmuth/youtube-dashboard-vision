import { useDashboard } from './context/DashboardContext';
import StatsPanel from './components/StatsPanel';
import Sidebar from './components/Sidebar';
import CategorySection from './components/CategorySection';
import AddChannelModal from './components/AddChannelModal';
import ColorPickerModal from './components/ColorPickerModal';
import NewCategoryModal from './components/NewCategoryModal';
import ManageCategoriesModal from './components/ManageCategoriesModal';
import NotesModal from './components/NotesModal';
import UsageModal from './components/UsageModal';
import ResetModal from './components/ResetModal';
import ToastContainer from './components/Toast';

export default function App() {
  const ctx = useDashboard();

  // The history is unbounded, so this one-line summary shows only the newest five and counts the
  // rest; the 🕒 Recent filter is where the full list lives.
  const recentPreview = ctx.recentVisible.slice(0, 5).join(', ');
  const recentMore = ctx.recentVisible.length - 5;

  return (
    <>
      <StatsPanel />

      <Sidebar />

      <main className="main">
        <header className="header">
          <div className="header-left">
            <h1>YouTube Dashboard Vision</h1>
          </div>
          <div className="header-controls">
            <input
              id="search"
              aria-label="Search categories"
              placeholder="Search categories..."
              value={ctx.searchQuery}
              onChange={(e) => ctx.setSearchQuery(e.target.value)}
            />
            <button
              id="themeToggle"
              onClick={ctx.toggleTheme}
              title={`Theme: ${ctx.themeName} — click for ${ctx.nextThemeName}`}
              aria-label={`Theme: ${ctx.themeName}. Switch to ${ctx.nextThemeName}`}
            >
              {ctx.themeIcon}
            </button>
          </div>
        </header>

        <div id="recent">
          🕒 Recently watched:{' '}
          <span>
            {ctx.recentVisible.length > 0
              ? recentPreview + (recentMore > 0 ? ` +${recentMore} more` : '')
              : 'None'}
          </span>
        </div>

        {ctx.allCategories.length === 0 ? (
          <div className="first-run">
            <h2>👋 Welcome to YouTube Dashboard Vision</h2>
            <p>
              Start by creating a category for the channels you want to follow — then click
              <strong> ➕ Add Channel</strong> to put your YouTube channels in it.
            </p>
            <button className="first-run-btn" onClick={() => ctx.setModalNewCat(true)}>
              📋 Create your first category
            </button>
            <p className="first-run-copy">&lt;&lt; © &gt;&gt; 2026 Peter Wassmuth: All rights reserved!</p>
          </div>
        ) : (
          ctx.filteredCategories.map(cat => (
            <CategorySection key={cat.key} category={cat} />
          ))
        )}
      </main>

      <AddChannelModal />
      <ColorPickerModal />
      <NewCategoryModal />
      <ManageCategoriesModal />
      <NotesModal />
      <UsageModal />
      <ResetModal />
      <ToastContainer />
    </>
  );
}
