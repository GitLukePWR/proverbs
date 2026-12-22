import { useEffect, useRef, useState, type RefObject } from 'react';
import { SHOWN_AT_TOP, nextHeaderScroll, type HeaderScroll } from '../domain/navigation';
import { lastInputWasKeyboard, trackInputModality } from '../platform/inputModality';
import { pageScroll, subscribeToScroll } from '../platform/scroll';

/** After a screen change, scrolling this soon is the browser placing the page (top, or a restored position), not the user. */
export const SETTLE_MS = 120;

/** Keyboard focus inside `el` now. Focus left there by a tap or click does not count. */
function keyboardFocusInside(el: HTMLElement | null): boolean {
  return !!el && el.contains(document.activeElement) && lastInputWasKeyboard();
}

/**
 * Whether the header should be out of view: hidden while scrolling down,
 * back on any scroll up, always shown near the top (`nextHeaderScroll`).
 *
 * - A change of `resetKey` (each screen change) shows it again, and the
 *   jump to the new screen's scroll position never hides it.
 * - While keyboard focus is inside `containerRef` (Tab into the header, or
 *   Enter on a full page's Back, which returns focus to the profile button)
 *   it stays shown. Focus left there by a tap or click does not pin it, so
 *   it still hides on the next scroll down.
 */
export function useHideOnScroll(resetKey: string, containerRef: RefObject<HTMLElement | null>): boolean {
  const [scrolledAway, setScrolledAway] = useState(false);
  const [pinned, setPinned] = useState(false);
  const state = useRef<HeaderScroll>(SHOWN_AT_TOP);
  const settleUntil = useRef(0);

  // A new screen: shown, measured afresh from wherever it ends up.
  const [shownKey, setShownKey] = useState(resetKey);
  if (shownKey !== resetKey) {
    setShownKey(resetKey);
    setScrolledAway(false);
  }

  useEffect(() => {
    settleUntil.current = performance.now() + SETTLE_MS;
    state.current = { hidden: false, anchor: pageScroll().y };
  }, [resetKey]);

  // Focus inside the header. Attached per screen, because full pages leave the header out.
  useEffect(() => {
    trackInputModality();
    const el = containerRef.current;
    // Focus may already be there (Back returning to the profile button), or may have
    // left with a header that was not on screen, with no blur to say so.
    setPinned(keyboardFocusInside(el));
    if (!el) return;
    const onFocusIn = () => setPinned(lastInputWasKeyboard());
    const onFocusOut = (event: FocusEvent) => {
      if (!el.contains(event.relatedTarget as Node | null)) setPinned(false);
    };
    el.addEventListener('focusin', onFocusIn);
    el.addEventListener('focusout', onFocusOut);
    return () => {
      el.removeEventListener('focusin', onFocusIn);
      el.removeEventListener('focusout', onFocusOut);
    };
  }, [resetKey, containerRef]);

  useEffect(
    () =>
      subscribeToScroll(() => {
        const { y, maxY } = pageScroll();
        if (performance.now() < settleUntil.current) {
          state.current = { hidden: false, anchor: y };
          // A scroll just before the change may have hidden it after the reset; the two must agree.
          setScrolledAway(false);
          return;
        }
        const next = nextHeaderScroll(state.current, y, maxY);
        if (next === state.current) return;
        state.current = next;
        setScrolledAway(next.hidden);
      }),
    [],
  );

  return scrolledAway && !pinned;
}
