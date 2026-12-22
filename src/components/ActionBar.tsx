import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTypingFocus } from '../hooks/useTypingFocus';
import { pinsActions, subscribeToPinnedActions } from '../platform/layout';

interface Props {
  children: ReactNode;
  /** How the actions sit in the page wherever they are not pinned (wider screens). */
  inlineClassName: string;
}

/**
 * The main action of a step (Check in a lesson, Next in onboarding). On a
 * phone it is pinned to the bottom edge, above the home bar, so it is in the
 * same place on every step however long the step is. On wider screens it
 * stays in the page. For focused practice only, where the tab bar is away.
 *
 * - An equal space is kept at the end of the page (--action-bar-height, used
 *   by AppShell's main, so a step's card does not grow an empty foot), and
 *   scrolling to a focused control stops above the bar, so it never covers
 *   anything.
 * - While a text field has focus it returns to the page: a pinned bar would
 *   ride on top of the keyboard, or be hidden behind it.
 * - Pinned, it lives in <body> (like FeedbackSheet), because an animated
 *   ancestor would trap a fixed element. The tab bar is inert during focused
 *   practice, so it still comes straight after the step in the tab order.
 */
export function ActionBar({ children, inlineClassName }: Props) {
  const phone = useSyncExternalStore(subscribeToPinnedActions, pinsActions, () => false);
  const typing = useTypingFocus();
  const pinned = phone && !typing;
  const barRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!pinned || !bar) return;
    const root = document.documentElement;
    const measure = () => {
      root.style.setProperty('--action-bar-height', `${bar.offsetHeight}px`);
      root.style.scrollPaddingBottom = `${bar.offsetHeight + 8}px`;
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(bar);
    return () => {
      observer?.disconnect();
      root.style.removeProperty('--action-bar-height');
      root.style.scrollPaddingBottom = '';
    };
  }, [pinned]);

  if (!pinned) {
    return (
      <div className={inlineClassName} data-action-bar="inline">
        {children}
      </div>
    );
  }
  return createPortal(
    <div
      ref={barRef}
      data-action-bar="pinned"
      className="fixed inset-x-0 bottom-0 z-20 select-none border-t border-line bg-cream px-card pb-[max(1rem,env(safe-area-inset-bottom))] pt-4"
    >
      <div className="mx-auto flex max-w-[44rem] flex-wrap items-center gap-3">{children}</div>
    </div>,
    document.body,
  );
}
