import { useDashboard } from '../context/DashboardContext';
import useFontSize from '../hooks/useFontSize';
import { SOCIAL_LINKS } from '../data/socialLinks';
import Modal from './Modal';

// A small launcher for the social platforms: every tile is a real link with the brand mark and
// the platform name as visible text, so the icon never carries the meaning alone and a screen
// reader hears the platform and that the page opens outside the app. Electron's window-open
// handler sends the http(s) URL to the default browser (see electron/main.cjs).
export default function SocialMediaModal() {
  const { modalSocial, setModalSocial } = useDashboard();
  const { increaseFont, decreaseFont, resetFont } = useFontSize();

  return (
    <Modal open={modalSocial} onClose={() => setModalSocial(false)} label="Social Media">
      <div className="usage-header">
        <h3>🌐 Social Media</h3>
        <div className="usage-font-controls">
          <button className="font-btn" onClick={decreaseFont} title="Decrease text size" aria-label="Decrease text size">A−</button>
          <button className="font-btn font-btn-reset" onClick={resetFont} title="Reset text size" aria-label="Reset text size">A</button>
          <button className="font-btn" onClick={increaseFont} title="Increase text size" aria-label="Increase text size">A+</button>
        </div>
      </div>

      <p className="modal-note">Each link opens the platform's website in your browser.</p>

      <div className="social-grid">
        {SOCIAL_LINKS.map(({ name, url, viewBox, path }) => (
          <a
            key={name}
            className="social-link"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox={viewBox} aria-hidden="true" focusable="false">
              <path d={path} />
            </svg>
            <span className="social-link-name">{name}</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </div>

      <div className="modal-buttons">
        <button className="modal-btn modal-btn-primary" onClick={() => setModalSocial(false)}>
          Close
        </button>
      </div>
    </Modal>
  );
}
