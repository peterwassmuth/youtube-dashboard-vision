import { useState, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import useFontSize from '../hooks/useFontSize';
import Modal from './Modal';

export default function ManageCategoriesModal() {
  const { modalManageCats, setModalManageCats, setModalCategoryColor, allCategories, allChannels, renameCategory, deleteCategory } = useDashboard();
  // Type sizes come from the shared dialog scale in modals.css; only the actions live here.
  const { increaseFont, decreaseFont, resetFont } = useFontSize();

  const [editing, setEditing] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!modalManageCats) { setEditing(null); setEditValue(''); setError(''); }
  }, [modalManageCats]);

  const startRename = (cat) => {
    setEditing(cat.key);
    setEditValue(cat.name);
    setError('');
  };

  const saveRename = (cat) => {
    const newName = editValue.trim();
    if (!newName) { setError('Category name cannot be empty.'); return; }
    const result = renameCategory(cat.key, newName);
    if (result === 'builtin') { setError('Built-in categories cannot be renamed.'); return; }
    if (result !== 'ok') { setError('This category already exists!'); return; }
    setEditing(null);
  };

  return (
    <Modal open={modalManageCats} onClose={() => setModalManageCats(false)} label="Manage Categories">
      <div className="usage-header">
        <h3>📋 Manage Categories</h3>
        <div className="usage-font-controls">
          <button className="font-btn" onClick={decreaseFont} title="Decrease text size" aria-label="Decrease text size">A−</button>
          <button className="font-btn font-btn-reset" onClick={resetFont} title="Reset text size" aria-label="Reset text size">A</button>
          <button className="font-btn" onClick={increaseFont} title="Increase text size" aria-label="Increase text size">A+</button>
        </div>
      </div>
      <div className="category-manage-list">
        {allCategories.map(cat => {
          const count = allChannels.filter(c => c.category === cat.key).length;
          const isCustom = cat.custom;
          const isEditing = editing === cat.key;

          return (
            <div className="category-manage-item" key={cat.key}>
              {isEditing ? (
                <>
                  <input
                    className="category-rename-input"
                    id="catRename"
                    aria-label="Category name"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveRename(cat);
                      if (e.key === 'Escape') setEditing(null);
                    }}
                    spellCheck={false}
                    autoComplete="off"
                    autoFocus
                  />
                  <button className="cat-action-btn" onClick={() => saveRename(cat)}>Save</button>
                  <button className="cat-action-btn" onClick={() => setEditing(null)}>Cancel</button>
                </>
              ) : (
                <>
                  <span className="cat-info">
                    {cat.name} ({count}){!isCustom ? ' [built-in]' : ''}
                  </span>
                  <div className="cat-actions">
                    {isCustom && (
                      <button
                        type="button"
                        className="cat-color-btn"
                        style={{ background: cat.color || 'var(--accent)' }}
                        title={`Category color for ${cat.name}`}
                        aria-label={`Change color for ${cat.name}`}
                        onClick={() => { setModalManageCats(false); setModalCategoryColor(cat.key); }}
                      />
                    )}
                    <button className="cat-action-btn" onClick={() => startRename(cat)}>Rename</button>
                    {isCustom && (
                      <button className="cat-action-btn danger" onClick={() => deleteCategory(cat, count)}>Delete</button>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
      {error && <div className="modal-error show" role="alert">⚠️ {error}</div>}
      <div className="modal-buttons">
        <button className="modal-btn modal-btn-secondary" onClick={() => setModalManageCats(false)}>Close</button>
      </div>
    </Modal>
  );
}
