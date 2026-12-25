import { useState, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import useFontSize from '../hooks/useFontSize';
import Modal from './Modal';

export default function NotesModal() {
  const { modalNotes, setModalNotes, notes, saveNote, deleteNote } = useDashboard();
  // Type sizes come from the shared dialog scale in modals.css; only the actions live here.
  const { increaseFont, decreaseFont, resetFont } = useFontSize();

  const [view, setView] = useState('list');
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!modalNotes) { setView('list'); setEditId(null); setTitle(''); setContent(''); setError(''); }
  }, [modalNotes]);

  const openEditor = (note) => {
    if (note) {
      setEditId(note.id);
      setTitle(note.title);
      setContent(note.content);
    } else {
      setEditId(null);
      setTitle('');
      setContent('');
    }
    setView('editor');
    setError('');
  };

  const save = () => {
    if (!title.trim()) { setError('Please enter a title.'); return; }
    saveNote({ id: editId, title: title.trim(), content });
    setView('list');
  };

  const sorted = [...notes].sort((a, b) => b.updated - a.updated);

  return (
    <Modal open={modalNotes} onClose={() => setModalNotes(false)} label="Notes">
      <div className="usage-header">
        <h3>📝 Notes</h3>
        <div className="usage-font-controls">
          <button className="font-btn" onClick={decreaseFont} title="Decrease text size" aria-label="Decrease text size">A−</button>
          <button className="font-btn font-btn-reset" onClick={resetFont} title="Reset text size" aria-label="Reset text size">A</button>
          <button className="font-btn" onClick={increaseFont} title="Increase text size" aria-label="Increase text size">A+</button>
        </div>
      </div>
      {view === 'list' ? (
        <>
          <button className="modal-btn modal-btn-primary modal-btn-block" onClick={() => openEditor(null)}>
            + New Note
          </button>
          <div className="notes-list">
            {sorted.length === 0 ? (
              <div className="notes-empty">No notes yet. Click "+ New Note" to create one.</div>
            ) : (
              sorted.map(note => (
                <div className="note-item" key={note.id}>
                  <span className="note-title">{note.title}</span>
                  <span className="note-date">{new Date(note.updated).toLocaleDateString()}</span>
                  <div className="note-actions">
                    <button className="cat-action-btn" onClick={() => openEditor(note)}>Edit</button>
                    <button className="cat-action-btn danger" onClick={() => { if (window.confirm(`Delete "${note.title}"?`)) deleteNote(note.id); }}>Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="modal-buttons">
            <button className="modal-btn modal-btn-secondary" onClick={() => setModalNotes(false)}>Close</button>
          </div>
        </>
      ) : (
        <>
          <label htmlFor="noteTitle">Title</label>
          <input id="noteTitle" type="text" value={title} onChange={(e) => { setTitle(e.target.value); setError(''); }} placeholder="Note title..." spellCheck={false} autoComplete="off" autoFocus aria-invalid={error ? true : undefined} aria-describedby={error ? 'noteError' : undefined} />
          <label htmlFor="noteContent">Content</label>
          <textarea id="noteContent" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your note here..." rows={8} spellCheck={false} />
          {error && <div id="noteError" className="modal-error show" role="alert">⚠️ {error}</div>}
          <div className="modal-buttons">
            <button className="modal-btn modal-btn-secondary" onClick={() => setView('list')}>Cancel</button>
            <button className="modal-btn modal-btn-primary" onClick={save}>Save</button>
          </div>
        </>
      )}
    </Modal>
  );
}
