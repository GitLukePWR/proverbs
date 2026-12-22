import { describe, expect, it } from 'vitest';
import { curlyContent, curlyQuotes } from './typography';

describe('curlyQuotes', () => {
  it.each([
    ['The word "course" pictures a road.', 'The word “course” pictures a road.'],
    ['"Yahweh" is a name.', '“Yahweh” is a name.'],
    ['Paths made "straight."', 'Paths made “straight.”'],
    ['God\'s direction, and you don\'t', 'God’s direction, and you don’t'],
    ['other people\'s and the speakers\' own', 'other people’s and the speakers’ own'],
    ['read \'above everything you guard\'.', 'read ‘above everything you guard’.'],
    ['He says, "Read it \'hastily\'"', 'He says, “Read it ‘hastily’”'],
    ['"\'Wait\' is hard"', '“‘Wait’ is hard”'],
    ['a promise ("Yahweh is the maker")', 'a promise (“Yahweh is the maker”)'],
    ['heard—"Come"—and "wait—" went', 'heard—“Come”—and “wait—” went'],
    ['ask "why?", then "how?"', 'ask “why?”, then “how?”'],
    ['\'tis so, said \'em in the \'90s', '’tis so, said ’em in the ’90s'],
  ])('%s', (straight, curly) => {
    expect(curlyQuotes(straight)).toBe(curly);
  });

  it('leaves text without straight quotes alone, so applying it twice changes nothing', () => {
    const curly = curlyQuotes('"God\'s" and \'yours\'');
    expect(curlyQuotes(curly)).toBe(curly);
    expect(curlyQuotes('It’s “fine”')).toBe('It’s “fine”');
    expect(curlyQuotes('')).toBe('');
  });
});

describe('curlyContent', () => {
  it('converts every text in a record and never changes the original', () => {
    const source = { id: 'prov-1', n: 3, on: true, none: null, list: ['a "b"'], prompts: { act: 'Don\'t' } };
    const before = structuredClone(source);
    expect(curlyContent(source)).toEqual({ ...source, list: ['a “b”'], prompts: { act: 'Don’t' } });
    expect(source).toEqual(before);
  });
});
