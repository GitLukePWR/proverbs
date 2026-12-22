import { useLayoutEffect, useRef, type AnimationEvent, type RefObject } from 'react';
import { useNavigationType, type Location } from 'react-router';
import { screenMotion } from '../domain/navigation';
import { browserAnimatedLastPop, historyIndex } from '../platform/history';
import { isWide } from '../platform/layout';
import { prefersReducedMotion } from '../platform/scroll';

/** The part of a screen that changes when the rest stays (`beside`): the reflection open beside the journal's list. */
const MOVING_PART = '[data-screen-part]';

/** Still again. Animations inside the screen bubble up here too, and are not ours. */
function onAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
  const target = event.target as HTMLElement;
  if (target === event.currentTarget || target.matches(MOVING_PART)) delete event.currentTarget.dataset.screenMotion;
}

/**
 * Moves a new screen in the way the navigation went (`screenMotion`). Put
 * the returned props on the element around the screen. That element is never
 * remounted: the animation restarts on it, so a screen that stays mounted
 * from one address to the next (chapters) keeps its state and its focus.
 *
 * `data-screen-motion` is there only while the screen moves (index.css), so
 * a still page has no transformed ancestor to catch a fixed element. With
 * reduced motion it is never set.
 *
 * `waiting` is whether a placeholder stands in for the screen. The
 * placeholder has already taken the new screen's place, so what replaces it
 * fades in there instead of sliding.
 */
export function useScreenMotion(location: Location, waiting: boolean): { ref: RefObject<HTMLDivElement | null>; onAnimationEnd: (event: AnimationEvent<HTMLDivElement>) => void } {
  const ref = useRef<HTMLDivElement>(null);
  const action = useNavigationType();
  const last = useRef<{ pathname: string | null; search: string; key: string | null; index: number | null; waiting: boolean }>({ pathname: null, search: '', key: null, index: null, waiting: false });

  useLayoutEffect(() => {
    const before = last.current;
    const index = historyIndex();
    last.current = { pathname: location.pathname, search: location.search, key: location.key, index, waiting };
    if (waiting) return;

    const moved = location.key === before.key ? null : screenMotion({
      from: before.pathname,
      to: location.pathname,
      fromSearch: before.search,
      toSearch: location.search,
      action,
      steps: index === null || before.index === null ? null : index - before.index,
      wide: isWide(),
      state: location.state,
    });
    const motion = before.waiting ? 'fade' : moved;
    const el = ref.current;
    if (!motion || !el || prefersReducedMotion()) return;
    if (before.pathname !== null && action === 'POP' && browserAnimatedLastPop()) return;

    delete el.dataset.screenMotion;
    if (motion === 'beside' && !el.querySelector(MOVING_PART)) return;
    void el.offsetWidth; // Restarts the animation when one is still running.
    el.dataset.screenMotion = motion;
  }, [location, action, waiting]);

  return { ref, onAnimationEnd };
}
