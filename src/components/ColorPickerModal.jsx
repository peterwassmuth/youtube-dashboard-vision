import { useDashboard } from '../context/DashboardContext';
import useFontSize from '../hooks/useFontSize';
import Modal from './Modal';
import { ACCENT_PRESETS } from '../data/channels';

// WCAG relative luminance, so the hint below uses the same maths as the standard.
function relativeLuminance(hex) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const channels = [0, 2, 4].map((i) => parseInt(match[1].slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((v) =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  if (la === null || lb === null) return null;
  const [high, low] = la > lb ? [la, lb] : [lb, la];
  return (high + 0.05) / (low + 0.05);
}

// --bg from src/styles/variables.css: the accent is drawn on this background.
const BACKGROUND = { dark: '#0f0f0f', light: '#f2f2f2' };
const MIN_CONTRAST = 3; // WCAG 1.4.11, non-text contrast

export default function ColorPickerModal() {
  const { modalColor, setModalColor, accentColor, setAccentColor, isLight, visionMode } = useDashboard();
  const { fontSize, increaseFont, decreaseFont, resetFont } = useFontSize();

  // Advice only: whatever the user picks is saved and applied, never blocked.
  const ratio = contrastRatio(accentColor, isLight ? BACKGROUND.light : BACKGROUND.dark);
  const lowContrast = ratio !== null && ratio < MIN_CONTRAST;

  return (
    <Modal open={modalColor} onClose={() => setModalColor(false)} label="Accent Color">
      <div className="usage-header">
        <h3>🎨 Accent Color</h3>
        <div className="usage-font-controls">
          <button className="font-btn" onClick={decreaseFont} title="Decrease text size" aria-label="Decrease text size">A−</button>
          <button className="font-btn font-btn-reset" onClick={resetFont} title="Reset text size" aria-label="Reset text size">A</button>
          <button className="font-btn" onClick={increaseFont} title="Increase text size" aria-label="Increase text size">A+</button>
        </div>
      </div>
      <p style={{ fontSize: Math.max(13, fontSize - 3), opacity: 0.7, margin: '0 0 5px' }}>Choose an accent color for the dashboard:</p>
      <div className="color-picker-grid">
        {ACCENT_PRESETS.map(p => {
          const isActive = accentColor.toLowerCase() === p.color.toLowerCase();
          return (
            <button
              key={p.color}
              className={isActive ? 'color-swatch active' : 'color-swatch'}
              style={{ background: p.color }}
              title={p.name}
              aria-label={'Select ' + p.name + ' accent color'}
              aria-pressed={isActive}
              onClick={() => setAccentColor(p.color)}
            />
          );
        })}
      </div>
      <div className="color-custom-row">
        <input
          id="customAccent"
          type="color"
          value={accentColor}
          onChange={(e) => setAccentColor(e.target.value)}
        />
        <label htmlFor="customAccent" style={{ fontSize }}>Custom color</label>
      </div>
      {visionMode && (
        <p className="accent-hint" role="status" style={{ fontSize: Math.max(13, fontSize - 3) }}>
          👁 Vision Mode is on, so the blue accent is used instead. Your color is saved and applies when
          Vision Mode is turned off.
        </p>
      )}
      {!visionMode && lowContrast && (
        <p className="accent-hint" role="status" style={{ fontSize: Math.max(13, fontSize - 3) }}>
          ⚠️ Low contrast on this background ({ratio.toFixed(1)}:1, below {MIN_CONTRAST}:1). Your color is
          still applied — try a lighter or darker shade, or turn on 👁 Vision Mode.
        </p>
      )}
      <div className="modal-buttons">
        <button className="modal-btn modal-btn-secondary" onClick={() => setAccentColor('#ff0000')}>Reset</button>
        <button className="modal-btn modal-btn-primary" onClick={() => setModalColor(false)}>Done</button>
      </div>
    </Modal>
  );
}
