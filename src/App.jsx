import { useDashboard } from './context/DashboardContext';
import useFontSize from './hooks/useFontSize';
import StatsPanel from './components/StatsPanel';
import Sidebar from './components/Sidebar';
import CategorySection from './components/CategorySection';
import AddChannelModal from './components/AddChannelModal';
import ColorPickerModal from './components/ColorPickerModal';
import NewCategoryModal from './components/NewCategoryModal';
import ManageCategoriesModal from './components/ManageCategoriesModal';
import CategoryColorModal from './components/CategoryColorModal';
import NotesModal from './components/NotesModal';
import UsageModal from './components/UsageModal';
import ResetModal from './components/ResetModal';
import SocialMediaModal from './components/SocialMediaModal';
import ToastContainer from './components/Toast';
import AddPlusIcon from './components/AddPlusIcon';

// The text-size buttons exist both in the sidebar and in every dialog's header. One always-mounted
// live region outside the inert background announces the new size (or the limit) whichever
// button changed it; keep it outside the inert wrapper below or it would be hidden from readers.
function FontSizeStatus() {
  const { textSizeStatus } = useFontSize();
  return <p className="sr-only" role="status">{textSizeStatus}</p>;
}

export default function App() {
  const ctx = useDashboard();

  // The history is unbounded, so this one-line summary shows only the newest five and counts the
  // rest; the 🕒 Recent filter is where the full list lives.
  const recentPreview = ctx.recentVisible.slice(0, 5).join(', ');
  const recentMore = ctx.recentVisible.length - 5;

  // While a dialog is open, the page behind it is taken out of the accessibility tree and the tab
  // order (inert + aria-hidden). aria-modal on the dialog alone is not enough for every reader:
  // the Windows UI Automation tree still listed the search field and the sidebar behind it.
  const dialogOpen = Boolean(
    ctx.modalAdd || ctx.modalColor || ctx.modalNewCat || ctx.modalManageCats ||
    ctx.modalCategoryColor || ctx.modalNotes || ctx.modalUsage || ctx.modalReset || ctx.modalSocial
  );

  return (
    <>
      <div inert={dialogOpen} aria-hidden={dialogOpen ? 'true' : undefined}>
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
                <strong> <AddPlusIcon /> Add Channel</strong> to put your YouTube channels in it.
              </p>
              <button className="first-run-btn" onClick={() => ctx.setModalNewCat(true)}>
                📋 Create your first category
              </button>
              <p className="first-run-note">
                This welcome message is shown only while your dashboard is empty.
              </p>
              <p className="first-run-copy">&lt;&lt; © &gt;&gt; 2026 Peter Wassmuth: MIT License</p>
            </div>
          ) : (
            ctx.filteredCategories.map(cat => (
              <CategorySection key={cat.key} category={cat} />
            ))
          )}
        </main>
      </div>

      <FontSizeStatus />

      <AddChannelModal />
      <ColorPickerModal />
      <NewCategoryModal />
      <ManageCategoriesModal />
      <CategoryColorModal />
      <NotesModal />
      <UsageModal />
      <ResetModal />
      <SocialMediaModal />
      <ToastContainer />
    </>
  );
}
