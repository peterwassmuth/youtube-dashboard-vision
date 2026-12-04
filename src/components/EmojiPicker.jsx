import { useEffect, useId, useRef, useState } from 'react';
import { EMOJI_CHOICES, EMOJI_COLUMNS } from '../data/emojis';

// A small in-app picker: no network and no dependency. The grid is a single tab stop
// (roving tabindex), so Tab does not walk through every emoji; the arrow keys move inside it.
export default function EmojiPicker({ value, onSelect }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const panelId = useId();

  const closeAndFocusTrigger = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  // Move focus into the grid when it opens, so the arrow keys work right away.
  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.focus();
  }, [open, activeIndex]);

  // A click anywhere outside the picker closes it without stealing focus.
  useEffect(() => {
    if (!open) return;
    const handleMouseDown = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, [open]);

  const openPicker = () => {
    const current = EMOJI_CHOICES.findIndex((item) => item.char === value);
    setActiveIndex(current >= 0 ? current : 0);
    setOpen(true);
  };

  const handleKeyDown = (event) => {
    if (!open) return;
    if (event.key === 'Escape') {
      // Stop here: Modal also listens for Escape and must not close the whole dialog.
      event.stopPropagation();
      event.preventDefault();
      closeAndFocusTrigger();
      return;
    }
    const last = EMOJI_CHOICES.length - 1;
    let next = null;
    if (event.key === 'ArrowRight') next = Math.min(last, activeIndex + 1);
    else if (event.key === 'ArrowLeft') next = Math.max(0, activeIndex - 1);
    else if (event.key === 'ArrowDown') next = Math.min(last, activeIndex + EMOJI_COLUMNS);
    else if (event.key === 'ArrowUp') next = Math.max(0, activeIndex - EMOJI_COLUMNS);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    if (next !== null) {
      event.preventDefault();
      setActiveIndex(next);
    }
  };

  const handleBlur = (event) => {
    // Tab past the last control closes the list; focus has already left the wrapper.
    if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
      setOpen(false);
    }
  };

  const choose = (char) => {
    onSelect(char);
    closeAndFocusTrigger();
  };

  return (
    <div className="emoji-picker" ref={wrapperRef} onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <button
        type="button"
        ref={triggerRef}
        className="emoji-picker-trigger"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => (open ? setOpen(false) : openPicker())}
      >
        <span className="emoji-picker-trigger-icon" aria-hidden="true">😀</span>
        Choose emoji
      </button>
      {open && (
        <div className="emoji-picker-panel" id={panelId} role="group" aria-label="Emoji choices">
          <div className="emoji-picker-grid">
            {EMOJI_CHOICES.map((item, index) => (
              <button
                key={item.char}
                type="button"
                ref={(element) => { optionRefs.current[index] = element; }}
                className="emoji-choice"
                title={item.name}
                aria-label={`Use ${item.name} emoji`}
                aria-pressed={value === item.char}
                tabIndex={index === activeIndex ? 0 : -1}
                onFocus={() => setActiveIndex(index)}
                onClick={() => choose(item.char)}
              >
                {item.char}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
