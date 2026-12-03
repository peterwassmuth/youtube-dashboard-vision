import { useState, useRef, useEffect } from 'react';
import { useDashboard, categoryKeyFromName } from '../context/DashboardContext';
import useFontSize from '../hooks/useFontSize';
import Modal from './Modal';

export default function AddChannelModal() {
  const { modalAdd, setModalAdd, addChannel, allCategories, addCategory } = useDashboard();
  const { fontSize, increaseFont, decreaseFont, resetFont } = useFontSize();

  const [url, setUrl] = useState('');
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const [catError, setCatError] = useState('');
  const [manualMode, setManualMode] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualImg, setManualImg] = useState('');
  const [previewImgFailed, setPreviewImgFailed] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!modalAdd) {
      setUrl(''); setPreview(null); setLoading(false); setError('');
      setCategoryInput(''); setCatError(''); setManualMode(false); setManualName(''); setManualImg('');
      setPreviewImgFailed(false);
      clearTimeout(timeoutRef.current);
    }
  }, [modalAdd]);

  // A new preview gets a fresh attempt; a dead image URL shows a note instead of a broken icon,
  // matching the person symbol the channel card falls back to afterwards.
  useEffect(() => {
    setPreviewImgFailed(false);
  }, [preview?.img]);

  const extractHandle = (u) => {
    const m = u.match(/youtube\.com\/(@[\w.-]+)/);
    return m ? m[1] : null;
  };

  const fetchChannel = async (u) => {
    const handle = extractHandle(u);
    if (!handle) { setError('Invalid YouTube URL. Use format: https://www.youtube.com/@channelname'); return; }
    setError(''); setLoading(true); setPreview(null); setManualMode(false);

    const ytUrl = 'https://www.youtube.com/' + handle;
    const proxies = [
      'https://api.allorigins.win/raw?url=' + encodeURIComponent(ytUrl),
      'https://corsproxy.io/?' + encodeURIComponent(ytUrl),
      'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(ytUrl),
    ];

    let html = null;
    for (const proxy of proxies) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 8000);
        const resp = await fetch(proxy, { signal: ctrl.signal });
        clearTimeout(timer);
        if (resp.ok) {
          const text = await resp.text();
          if (text && text.length > 1000) { html = text; break; }
        }
      } catch { /* try next */ }
    }

    if (!html) {
      setLoading(false);
      setManualMode(true);
      setManualName(handle.replace(/^@/, ''));
      return;
    }

    try {
      const titleMatch = html.match(/<title>([^<]+)<\/title>/);
      const channelName = titleMatch ? titleMatch[1].replace(/ - YouTube$/, '').trim() : handle.replace(/^@/, '');

      let imgSrc = '';
      const yt3Match = html.match(/"avatarThumbnailUrl"\s*:\s*"(https:\/\/yt3\.googleusercontent\.com[^"]+)"/);
      if (yt3Match) imgSrc = yt3Match[1];
      else {
        const imgMatch = html.match(/<img[^>]+src="(https:\/\/yt3\.googleusercontent\.com[^"]+)"[^>]*>/);
        if (imgMatch) imgSrc = imgMatch[1];
      }

      if (!imgSrc) { setLoading(false); setManualMode(true); setManualName(channelName); return; }

      if (!imgSrc.includes('=s')) imgSrc += '=s160-c-k-c0x00ffffff-no-rj';
      else imgSrc = imgSrc.replace(/=s\d+.*$/, '=s160-c-k-c0x00ffffff-no-rj');

      setPreview({ name: channelName, img: imgSrc, url: ytUrl });
    } catch {
      setManualMode(true);
      setManualName(handle.replace(/^@/, ''));
    }
    setLoading(false);
  };

  const handleUrlChange = (e) => {
    const v = e.target.value;
    setUrl(v); setError(''); setPreview(null); setManualMode(false);
    clearTimeout(timeoutRef.current);
    if (v.trim()) timeoutRef.current = setTimeout(() => fetchChannel(v.trim()), 800);
  };

  const applyManual = () => {
    if (!manualName.trim()) { setError('Please enter a channel name.'); return; }
    if (!manualImg.trim()) { setError('Please enter an image URL.'); return; }
    let img = manualImg.trim();
    if (img.includes('yt3.googleusercontent.com')) {
      if (!img.includes('=s')) img += '=s160-c-k-c0x00ffffff-no-rj';
      else img = img.replace(/=s\d+.*$/, '=s160-c-k-c0x00ffffff-no-rj');
    }
    const ytUrl = url.includes('youtube.com') ? 'https://www.youtube.com/' + extractHandle(url) : url;
    setPreview({ name: manualName.trim(), img, url: ytUrl });
    setManualMode(false);
    setError('');
  };

  const handleCategoryChange = (e) => {
    setCategoryInput(e.target.value);
    setCatError('');
  };

  const handleAdd = () => {
    if (!preview) return;
    const typed = categoryInput.trim();
    if (!typed) { setCatError('Please pick a category or type a new name.'); return; }

    // A typed name that does not exist yet becomes a category here, so adding a channel never
    // requires leaving this dialog first. An existing category is matched on its key or its
    // visible name: built-in keys and titles differ, and a second section with an identical
    // title would be confusing.
    const key = categoryKeyFromName(typed);
    const existing = allCategories.find(c => c.key === key || categoryKeyFromName(c.name) === key);
    if (!existing) {
      addCategory({ name: typed, emoji: '', key });
    }

    const id = 'custom-' + preview.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    addChannel({ ...preview, id, category: existing ? existing.key : key });
    setModalAdd(false);
  };

  return (
    <Modal open={modalAdd} onClose={() => setModalAdd(false)}>
      <div className="usage-header">
        <h3>➕ Add YouTube Channel</h3>
        <div className="usage-font-controls">
          <button className="font-btn" onClick={decreaseFont} title="Decrease text size" aria-label="Decrease text size">A−</button>
          <button className="font-btn font-btn-reset" onClick={resetFont} title="Reset text size" aria-label="Reset text size">A</button>
          <button className="font-btn" onClick={increaseFont} title="Increase text size" aria-label="Increase text size">A+</button>
        </div>
      </div>
      <label htmlFor="addChannelUrl" style={{ fontSize }}>YouTube-URL</label>
      <input id="addChannelUrl" type="text" value={url} onChange={handleUrlChange} placeholder="https://www.youtube.com/@channelname" spellCheck={false} autoComplete="off" style={{ fontSize }} />
      {loading && (
        <div className="modal-loading show"><div className="spinner" /><span>Fetching channel info...</span></div>
      )}
      {error && <div className="modal-error show">⚠️ {error}</div>}
      {manualMode && (
        <div style={{ textAlign: 'left' }}>
          <p style={{ margin: '0 0 10px', fontSize: Math.max(13, fontSize - 3), opacity: 0.7 }}>Could not auto-fetch. Enter details manually:</p>
          <label htmlFor="manualName" style={{ fontSize }}>Channel name</label>
          <input id="manualName" type="text" value={manualName} onChange={(e) => setManualName(e.target.value)} spellCheck={false} autoComplete="off" style={{ fontSize }} />
          <label htmlFor="manualImg" style={{ fontSize }}>Image URL</label>
          <input id="manualImg" type="text" value={manualImg} onChange={(e) => setManualImg(e.target.value)} placeholder="https://yt3.googleusercontent.com/..." spellCheck={false} autoComplete="off" style={{ fontSize }} />
          <button className="modal-btn modal-btn-primary" style={{ marginTop: 10 }} onClick={applyManual}>Apply</button>
        </div>
      )}
      {preview && !manualMode && (
        <div className="modal-preview">
          {previewImgFailed ? (
            <span className="preview-placeholder">Image could not be loaded</span>
          ) : (
            <img src={preview.img} alt="Channel avatar" onError={() => setPreviewImgFailed(true)} />
          )}
          <span className="preview-name" style={{ fontSize }}>{preview.name}</span>
        </div>
      )}
      {!loading && !manualMode && !preview && (
        <div className="modal-preview"><span className="preview-placeholder">Paste a URL above to preview</span></div>
      )}
      <label htmlFor="addChannelCat" style={{ fontSize }}>Category</label>
      <input
        id="addChannelCat"
        type="text"
        list="addChannelCatOptions"
        value={categoryInput}
        onChange={handleCategoryChange}
        placeholder="Pick one or type a new name"
        spellCheck={false}
        autoComplete="off"
        aria-describedby="addChannelCatHint"
        style={{ fontSize }}
      />
      <datalist id="addChannelCatOptions">
        {allCategories.map(c => (
          <option key={c.key} value={c.name} />
        ))}
      </datalist>
      <p id="addChannelCatHint" className="field-hint" style={{ fontSize: Math.max(13, fontSize - 3) }}>
        Type a name that does not exist yet and the category is created when you add the channel.
      </p>
      {catError && <div className="modal-error show">{catError}</div>}
      <div className="modal-buttons">
        <button className="modal-btn modal-btn-secondary" onClick={() => setModalAdd(false)}>Cancel</button>
        <button className="modal-btn modal-btn-primary" disabled={!preview} onClick={handleAdd}>Add</button>
      </div>
    </Modal>
  );
}
