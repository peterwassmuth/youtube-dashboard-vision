// The add-channel plus as an inline SVG instead of the ➕ emoji: the emoji is coloured by the
// operating system (purple on Windows) and cannot be recoloured with CSS. An SVG draws the same
// shape everywhere and takes the favourite star's yellow through .add-plus-icon in components.css.
// Decorative only: every place that shows it also has the visible "Add Channel" label.
export default function AddPlusIcon() {
  return (
    <svg
      className="add-plus-icon"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 4v16M4 12h16" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}
