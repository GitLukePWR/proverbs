import { describe, expect, it } from 'vitest';
import { MAX_NAME_LENGTH, sanitizeName } from './name';

describe('sanitizeName', () => {
  it('keeps a name as typed, in any script', () => {
    for (const name of ['Ruth', 'Mary Ann', 'O’Neil', 'Zoë', '美咲', 'محمد']) expect(sanitizeName(name)).toBe(name);
  });

  it('puts it on one line with single spaces', () => {
    expect(sanitizeName('  Mary \n  Ann\t')).toBe('Mary Ann');
    expect(sanitizeName('Ru\u202eth')).toBe('Ru th');
  });

  it('is null for nothing, or something that is not text', () => {
    for (const value of ['', '   ', '\n', '\u200b', ' \u200d\u2060 ', null, undefined, 7, {}, ['Ruth']]) expect(sanitizeName(value)).toBeNull();
  });

  it('shortens a very long one without splitting a character or ending in a space', () => {
    expect(sanitizeName('a'.repeat(80))).toHaveLength(MAX_NAME_LENGTH);
    expect([...(sanitizeName('🌿'.repeat(80)) ?? '')]).toHaveLength(MAX_NAME_LENGTH);
    expect(sanitizeName(`${'a'.repeat(MAX_NAME_LENGTH - 1)} b`)).toBe('a'.repeat(MAX_NAME_LENGTH - 1));
  });
});
