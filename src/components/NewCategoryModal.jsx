import { useState, useEffect } from 'react';
import { useDashboard, categoryKeyFromName } from '../context/DashboardContext';
import useFontSize from '../hooks/useFontSize';
import Modal from './Modal';
import EmojiPicker from './EmojiPicker';

export default function NewCategoryModal() {
  const { modalNewCat, setModalNewCat, addCategory, allCategories } = useDashboard();
  // Type sizes come from the shared dialog scale in modals.css; only the actions live here.
  const { increaseFont, decreaseFont, resetFont } = useFontSize();

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!modalNewCat) { setName(''); setEmoji(''); setError(''); }
  }, [modalNewCat]);

  const handleCreate = () => {
    if (!name.trim()) { setError('Please enter a category name.'); return; }
    const key = categoryKeyFromName(name);
    // Compare the visible name as well: a built-in category's key and title can differ, so a
    // key-only check let a category with an identical title be created next to it.
    const exists = allCategories.some(c => c.key === key || categoryKeyFromName(c.name) === key);
    if (exists) { setError('This category already exists!'); return; }
    addCategory({ name: name.trim(), emoji: emoji.trim(), key });
    setModalNewCat(false);
  };

  return (
    <Modal open={modalNewCat} onClose={() => setModalNewCat(false)} label="New Category">
      <div className="usage-header">
        <h3>📋 New Category</h3>
        <div className="usage-font-controls">
          <button className="font-btn" onClick={decreaseFont} title="Decrease text size" aria-label="Decrease text size">A−</button>
          <button className="font-btn font-btn-reset" onClick={resetFont} title="Reset text size" aria-label="Reset text size">A</button>
          <button className="font-btn" onClick={increaseFont} title="Increase text size" aria-label="Increase text size">A+</button>
        </div>
      </div>
      <label htmlFor="catName">Category name</label>
      <input id="catName" type="text" value={name} onChange={(e) => { setName(e.target.value); setError(''); }} placeholder="e.g. Gaming" spellCheck={false} autoComplete="off" aria-invalid={error ? true : undefined} aria-describedby={error ? 'catNameError' : undefined} />
      <label htmlFor="catEmoji">Emoji (optional)</label>
      <input id="catEmoji" type="text" value={emoji} onChange={(e) => setEmoji(e.target.value)} placeholder="e.g. 🎮" maxLength={4} spellCheck={false} autoComplete="off" />
      <EmojiPicker value={emoji} onSelect={setEmoji} />
      {error && <div id="catNameError" className="modal-error show" role="alert">{error}</div>}
      <div className="modal-buttons">
        <button className="modal-btn modal-btn-secondary" onClick={() => setModalNewCat(false)}>Cancel</button>
        <button className="modal-btn modal-btn-primary" onClick={handleCreate}>Create</button>
      </div>
    </Modal>
  );
}
