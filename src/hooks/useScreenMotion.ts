import { useEffect, useLayoutEffect, useRef, type AnimationEvent, type RefObject } from 'react';
import { useNavigationType, type Location } from 'react-router';
import { screenMotion } from '../domain/navigation';
import { browserAnimatedLastPop, historyIndex, trackBrowserTransitions } from '../platform/history';
import { isWide } from '../platform/layout';
import { prefersReducedMotion } from '../platform/scroll';

/** Still again. Animations inside the screen bubble up here too, and are not ours. */
function onAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
  if (event.target === event.currentTarget) delete event.currentTarget.dataset.screenMotion;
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
  const last = useRef<{ pathname: string | null; key: string | null; index: number | null; waiting: boolean }>({ pathname: null, key: null, index: null, waiting: false });

  useEffect(() => trackBrowserTransitions(), []);

  useLayoutEffect(() => {
    const before = last.current;
    const index = historyIndex();
    last.current = { pathname: location.pathname, key: location.key, index, waiting };
    if (waiting) return;

    const moved = location.key === before.key ? null : screenMotion({
      from: before.pathname,
      to: location.pathname,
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
    void el.offsetWidth; // Restarts the animation when one is still running.
    el.dataset.screenMotion = motion;
  }, [location, action, waiting]);

  return { ref, onAnimationEnd };
}
