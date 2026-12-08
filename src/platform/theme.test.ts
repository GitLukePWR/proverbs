// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { applyTheme } from './theme';

const bar = () => document.querySelectorAll('meta[name="theme-color"]');

describe('applyTheme', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme');
    bar().forEach((m) => m.remove());
  });

  it('sets the theme and puts in a fresh bar colour tag, so browsers that read it only once still follow', () => {
    const first = document.createElement('meta');
    first.name = 'theme-color';
    first.content = '#F6F2E9';
    document.head.appendChild(first);

    applyTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(bar()).toHaveLength(1);
    expect(bar()[0]).not.toBe(first);
    expect(bar()[0]!.getAttribute('content')).toBe('#121814');

    const darkTag = bar()[0];
    applyTheme('dark');
    expect(bar()[0]).toBe(darkTag);

    applyTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(bar()).toHaveLength(1);
    expect(bar()[0]!.getAttribute('content')).toBe('#f6f2e9');
  });
});
