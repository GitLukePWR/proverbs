import { describe, expect, it } from 'vitest';
import { LIST_PAGE, LIST_TAIL, parseShown, shownCount } from './showMore';

describe('a long list, a page at a time', () => {
  it('reads whole pages from the address, and one page from anything else', () => {
    expect(parseShown('60')).toBe(60);
    expect(parseShown('41')).toBe(60);
    for (const odd of [null, '', '0', '-40', 'lots', 'Infinity', '20']) expect(parseShown(odd)).toBe(LIST_PAGE);
  });

  it('shows what was asked for, and a short tail with it', () => {
    expect(shownCount(108, 20)).toBe(20);
    expect(shownCount(108, 120)).toBe(108);
    expect(shownCount(7, 20)).toBe(7);
    expect(shownCount(LIST_PAGE + LIST_TAIL, LIST_PAGE)).toBe(LIST_PAGE + LIST_TAIL);
    expect(shownCount(LIST_PAGE + LIST_TAIL + 1, LIST_PAGE)).toBe(LIST_PAGE);
  });
});
