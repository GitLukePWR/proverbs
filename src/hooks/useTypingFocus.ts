import { useEffect, useState } from 'react';

/** Input types that bring up a phone's keyboard (a checkbox or a slider does not). */
const TYPED_INPUTS = new Set(['text', 'search', 'email', 'url', 'tel', 'number', 'password']);

/** Whether an element takes typed text, so focusing it on a phone opens the keyboard. */
export function takesTyping(el: Element | null): boolean {
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return !el.readOnly && !el.disabled;
  if (el instanceof HTMLInputElement) return TYPED_INPUTS.has(el.type) && !el.readOnly && !el.disabled;
  return el instanceof HTMLElement && el.isContentEditable;
}

/**
 * Whether a text field has focus: on a phone, the keyboard is open. The tab
 * bar steps aside then. Otherwise a browser that resizes the page for the
 * keyboard (Android) floats it on top of the keyboard, and one that doesn't
 * (iOS) can show it over the text being written.
 *
 * Moving from one field to the next is one stretch of typing: focus leaving
 * a field is checked a frame later, so the bar never flickers in between.
 */
export function useTypingFocus(): boolean {
  const [typing, setTyping] = useState(() => (typeof document !== 'undefined' ? takesTyping(document.activeElement) : false));

  useEffect(() => {
    let frame = 0;
    const check = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setTyping(takesTyping(document.activeElement)));
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!takesTyping(event.target as Element | null)) return check();
      cancelAnimationFrame(frame);
      setTyping(true);
    };
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', check);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', check);
    };
  }, []);

  return typing;
}
