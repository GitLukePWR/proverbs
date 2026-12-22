/**
 * Scroll an element into view (respecting reduced motion) and optionally focus
 * it. `block: 'nearest'` moves only as far as it must, so what comes just
 * before the element stays in view and one already on screen does not move.
 */
export function scrollToElement(id: string, { focus = false, block = 'start' }: { focus?: boolean; block?: 'start' | 'nearest' } = {}): void {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block });
  if (focus) {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** The page's scroll position and the furthest it can scroll. */
export function pageScroll(): { y: number; maxY: number } {
  const root = document.documentElement;
  return { y: window.scrollY, maxY: Math.max(0, root.scrollHeight - window.innerHeight) };
}

/**
 * Call `onSeen` once, when all of `el` is on screen and clear of the header
 * and tab bar. At once where the browser cannot tell. Returns a cancel.
 */
export function whenSeen(el: Element, onSeen: () => void): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    onSeen();
    return () => {};
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      onSeen();
    },
    { threshold: 1, rootMargin: '-72px 0px -88px' },
  );
  observer.observe(el);
  return () => observer.disconnect();
}

/** Call `onScroll` at most once a frame while the page scrolls. Returns an unsubscribe. */
export function subscribeToScroll(onScroll: () => void): () => void {
  let frame = 0;
  const handler = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      onScroll();
    });
  };
  window.addEventListener('scroll', handler, { passive: true });
  return () => {
    window.removeEventListener('scroll', handler);
    if (frame) cancelAnimationFrame(frame);
  };
}

/**
 * Back to the top of the page: a smooth scroll, or at once with reduced
 * motion. Focus moves to the page's main heading without a second jump, so
 * keyboard and screen-reader users start from the top too.
 */
export function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  focusMainHeading();
}

/** Focus the main heading (the `h1` in `main`) without scrolling. Returns whether there was one. */
export function focusMainHeading(): boolean {
  const heading = document.querySelector<HTMLElement>('main h1') ?? document.querySelector<HTMLElement>('h1');
  if (!heading) return false;
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
  heading.classList.add('outline-none');
  heading.focus({ preventScroll: true });
  return true;
}
