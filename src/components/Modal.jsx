import { useEffect, useRef } from 'react';

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function Modal({ open, onClose, children, label }) {
  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Effect 1: Focus management — only runs when `open` changes
  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';
    const focusFirst = () => {
      if (modalRef.current) {
        // Start on the field the modal is about. The text-size toolbar is the first focusable
        // element in the markup, so without this a screen reader announces "Decrease text size"
        // before the content the modal was opened for. A dialog with no field (Usage, Reset)
        // focuses its own frame, so the reader starts at the dialog name and content.
        const field = modalRef.current.querySelector(
          'input:not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, select'
        );
        if (field) field.focus();
        else modalRef.current.focus();
      }
    };
    // Try immediately, then after paint, then as fallback
    focusFirst();
    requestAnimationFrame(focusFirst);
    const timer = setTimeout(focusFirst, 50);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = '';
      if (previousFocusRef.current && previousFocusRef.current.focus) {
        previousFocusRef.current.focus();
      }
    };
  }, [open]);

  // Effect 2: Keyboard handler — stable reference via ref
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') { onCloseRef.current(); return; }
      if (e.key !== 'Tab' || !modalRef.current) return;
      const focusable = modalRef.current.querySelectorAll(FOCUSABLE);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="modal" ref={modalRef} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
