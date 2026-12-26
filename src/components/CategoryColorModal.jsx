import { useDashboard } from '../context/DashboardContext';
import useFontSize from '../hooks/useFontSize';
import Modal from './Modal';

// A small palette that covers the main hues; the colour wheel below accepts any custom value.
const PRESETS = [
  { name: 'Red', color: '#ff0000' },
  { name: 'Orange', color: '#ff6600' },
  { name: 'Amber', color: '#ffaa00' },
  { name: 'Green', color: '#00cc44' },
  { name: 'Teal', color: '#00bbaa' },
  { name: 'Sky', color: '#0099ff' },
  { name: 'Blue', color: '#2962ff' },
  { name: 'Purple', color: '#9933cc' },
  { name: 'Pink', color: '#ff3399' },
  { name: 'Gray', color: '#8a8a8a' },
];

// WCAG relative luminance, same maths as the Accent Color dialog, so the hint is consistent.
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

// --bg from src/styles/variables.css: the category title is drawn on this background.
const BACKGROUND = { dark: '#0f0f0f', light: '#f2f2f2' };
const MIN_CONTRAST = 3; // WCAG 1.4.11, non-text contrast

export default function CategoryColorModal() {
  const {
    modalCategoryColor, setModalCategoryColor, setModalManageCats,
    allCategories, setCategoryColor, accentColor, isLight, visionMode,
  } = useDashboard();
  // Type sizes come from the shared dialog scale in modals.css; only the actions live here.
  const { increaseFont, decreaseFont, resetFont } = useFontSize();

  const category = modalCategoryColor
    ? allCategories.find(c => c.key === modalCategoryColor)
    : null;

  // Closing returns to Manage Categories, where the color was chosen.
  const close = () => {
    setModalCategoryColor(null);
    setModalManageCats(true);
  };

  if (!category) return null;

  const chosen = category.color || null;
  const ratio = chosen ? contrastRatio(chosen, isLight ? BACKGROUND.light : BACKGROUND.dark) : null;
  const lowContrast = ratio !== null && ratio < MIN_CONTRAST;

  return (
    <Modal open onClose={close} label={`Category Color: ${category.name}`}>
      <div className="usage-header">
        <h3>🎨 Category Color</h3>
        <div className="usage-font-controls">
          <button className="font-btn" onClick={decreaseFont} title="Decrease text size" aria-label="Decrease text size">A−</button>
          <button className="font-btn font-btn-reset" onClick={resetFont} title="Reset text size" aria-label="Reset text size">A</button>
          <button className="font-btn" onClick={increaseFont} title="Increase text size" aria-label="Increase text size">A+</button>
        </div>
      </div>
      <p className="modal-note">
        Choose a title color for <strong>{category.name}</strong>. The default uses the dashboard
        accent color. Changes apply immediately.
      </p>
      <div className="color-picker-grid">
        {PRESETS.map(p => {
          const isActive = chosen !== null && chosen.toLowerCase() === p.color;
          return (
            <button
              key={p.color}
              type="button"
              className={isActive ? 'color-swatch active' : 'color-swatch'}
              style={{ background: p.color }}
              title={p.name}
              aria-label={`Select ${p.name} for ${category.name}`}
              aria-pressed={isActive}
              onClick={() => setCategoryColor(category.key, p.color)}
            />
          );
        })}
      </div>
      <div className="color-custom-row">
        <input
          id="customCategoryColor"
          type="color"
          value={chosen || accentColor}
          onChange={(e) => setCategoryColor(category.key, e.target.value)}
        />
        <label htmlFor="customCategoryColor">Custom color</label>
      </div>
      {visionMode && (
        <p className="accent-hint" role="status">
          👁 Vision Mode is on, so the blue accent is used for every category title instead. Your
          color is saved and applies when Vision Mode is turned off.
        </p>
      )}
      {!visionMode && lowContrast && (
        <p className="accent-hint" role="status">
          ⚠️ Low contrast on this background ({ratio.toFixed(1)}:1, below {MIN_CONTRAST}:1). Your
          color is still applied — try a lighter or darker shade, or turn on 👁 Vision Mode.
        </p>
      )}
      <div className="modal-buttons">
        <button
          className="modal-btn modal-btn-secondary"
          disabled={!chosen}
          onClick={() => setCategoryColor(category.key, null)}
        >
          Use default color
        </button>
        <button className="modal-btn modal-btn-primary" onClick={close}>Done</button>
      </div>
    </Modal>
  );
}
