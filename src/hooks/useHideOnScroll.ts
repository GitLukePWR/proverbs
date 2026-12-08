import { useEffect, useRef, useState } from 'react';
import { SHOWN_AT_TOP, nextHeaderScroll, type HeaderScroll } from '../domain/navigation';
import { pageScroll, subscribeToScroll } from '../platform/scroll';

/** After a screen change, scrolling this soon is the browser placing the page (top, or a restored position), not the user. */
const SETTLE_MS = 120;

/**
 * Whether the header should be out of view: hidden while scrolling down,
 * back on any scroll up, always shown near the top (`nextHeaderScroll`).
 * A change of `resetKey` (each screen change) shows it again, and the jump
 * to the new screen's scroll position never hides it.
 */
export function useHideOnScroll(resetKey: string): boolean {
  const [hidden, setHidden] = useState(false);
  const state = useRef<HeaderScroll>(SHOWN_AT_TOP);
  const settleUntil = useRef(0);

  // A new screen: shown, measured afresh from wherever it ends up.
  const [shownKey, setShownKey] = useState(resetKey);
  if (shownKey !== resetKey) {
    setShownKey(resetKey);
    setHidden(false);
  }

  useEffect(() => {
    settleUntil.current = performance.now() + SETTLE_MS;
    state.current = { hidden: false, anchor: pageScroll().y };
  }, [resetKey]);

  useEffect(
    () =>
      subscribeToScroll(() => {
        const { y, maxY } = pageScroll();
        if (performance.now() < settleUntil.current) {
          state.current = { hidden: false, anchor: y };
          return;
        }
        const next = nextHeaderScroll(state.current, y, maxY);
        if (next === state.current) return;
        state.current = next;
        setHidden(next.hidden);
      }),
    [],
  );

  return hidden;
}
