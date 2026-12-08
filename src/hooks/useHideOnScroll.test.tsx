import { act, fireEvent, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SETTLE_MS, useHideOnScroll } from './useHideOnScroll';

/*
 * The hook against a real (jsdom) page: scroll events are dispatched with
 * window.scrollY set by hand, and fake timers drive requestAnimationFrame
 * and performance.now, so the settle window is exact.
 */

let header: HTMLElement;
let link: HTMLAnchorElement;
let outside: HTMLButtonElement;

function scrollTo(y: number) {
  act(() => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true, writable: true });
    window.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(20);
  });
}

function setup(key = 'a') {
  const ref = { current: header };
  const hook = renderHook(({ k }) => useHideOnScroll(k, ref), { initialProps: { k: key } });
  // Past the settle window that follows the first screen.
  act(() => void vi.advanceTimersByTime(SETTLE_MS + 10));
  return hook;
}

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: 5000, configurable: true });
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true, writable: true });
  header = document.createElement('header');
  link = document.createElement('a');
  link.href = '#/journal';
  header.append(link);
  outside = document.createElement('button');
  document.body.append(header, outside);
});

afterEach(() => {
  header.remove();
  outside.remove();
  vi.useRealTimers();
});

describe('useHideOnScroll', () => {
  it('hides on scroll down and shows on scroll up', () => {
    const { result } = setup();
    expect(result.current).toBe(false);
    scrollTo(300);
    expect(result.current).toBe(true);
    scrollTo(280);
    expect(result.current).toBe(false);
  });

  it('stays shown while keyboard focus is inside the header', () => {
    const { result } = setup();
    act(() => {
      fireEvent.keyDown(document, { key: 'Tab' });
      link.focus();
    });
    scrollTo(400);
    expect(result.current).toBe(false);
    // Tabbing out releases it: the next scroll down hides it.
    act(() => {
      fireEvent.keyDown(document, { key: 'Tab' });
      outside.focus();
    });
    scrollTo(700);
    expect(result.current).toBe(true);
  });

  it('is not pinned by focus a click or tap leaves in the header', () => {
    const { result } = setup();
    act(() => {
      fireEvent.pointerDown(link);
      fireEvent.mouseDown(link);
      link.focus();
    });
    scrollTo(400);
    expect(result.current).toBe(true);
  });

  it('is not pinned by focus handed back after a pointer Back (the profile button)', () => {
    act(() => void fireEvent.mouseDown(document.body));
    const { result, rerender } = setup('a');
    scrollTo(400);
    expect(result.current).toBe(true);
    // A new screen, with focus returned to a control in the header by script.
    act(() => link.focus());
    rerender({ k: 'b' });
    expect(result.current).toBe(false);
    act(() => void vi.advanceTimersByTime(SETTLE_MS + 10));
    scrollTo(800);
    expect(result.current).toBe(true);
  });

  it('is pinned when that focus came back by keyboard (Enter on Back)', () => {
    const { result, rerender } = setup('a');
    act(() => {
      fireEvent.keyDown(document, { key: 'Enter' });
      link.focus();
    });
    rerender({ k: 'b' });
    act(() => void vi.advanceTimersByTime(SETTLE_MS + 10));
    scrollTo(800);
    expect(result.current).toBe(false);
  });

  it('shows again on every screen change', () => {
    const { result, rerender } = setup('a');
    scrollTo(500);
    expect(result.current).toBe(true);
    rerender({ k: 'b' });
    expect(result.current).toBe(false);
  });

  it('ignores the jump to a new screen’s scroll position within the settle window', () => {
    const { result, rerender } = setup('a');
    rerender({ k: 'b' });
    // The browser restoring a deep position straight after the change: not a scroll down.
    scrollTo(1200);
    expect(result.current).toBe(false);
    act(() => void vi.advanceTimersByTime(SETTLE_MS));
    // From there, the user scrolling down hides it as usual.
    scrollTo(1300);
    expect(result.current).toBe(true);
  });
});
