/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * index.html paints the splash before the stylesheet loads, so it repeats a
 * few colour tokens by value. This keeps those copies in step with index.css.
 */
// Read from disk: a CSS import in tests is replaced by the stylesheet pipeline.
const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');
const style = html.slice(html.indexOf('<style>'), html.indexOf('</style>'));

/** The body of the first block opened by `opener` (braces balanced). */
function block(source: string, opener: string): string {
  const start = source.indexOf(opener);
  if (start < 0) throw new Error(`Missing ${opener}`);
  const open = source.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}' && --depth === 0) return source.slice(open + 1, i);
  }
  throw new Error(`Unclosed ${opener}`);
}

function token(source: string, name: string): string {
  const match = new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'i').exec(source);
  if (!match) throw new Error(`Missing --color-${name}`);
  return match[1]!.toLowerCase();
}

/** The value of `property` in the rule for exactly `selector`. */
function declared(source: string, selector: string, property: string): string | undefined {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rule = new RegExp(`(?:^|[}\\n])\\s*${escaped}\\s*\\{([^}]*)\\}`).exec(source);
  const value = rule && new RegExp(`(?:^|[;\\s])${property}:\\s*(#[0-9a-f]{6})`, 'i').exec(rule[1] ?? '');
  return value?.[1]?.toLowerCase();
}

const tokens = (source: string) => ({
  cream: token(source, 'cream'),
  forest: token(source, 'forest'),
  sage: token(source, 'sage'),
  sageDeep: token(source, 'sage-deep'),
});

describe('splash colours in index.html', () => {
  it('match the light tokens', () => {
    const t = tokens(block(css, '@theme'));
    expect(declared(style, 'html', 'background')).toBe(t.cream);
    expect(declared(style, '.wize-splash', 'background')).toBe(t.cream);
    expect(declared(style, '.wize-splash', 'color')).toBe(t.forest);
    expect(declared(style, '.wize-splash-seed', 'background')).toBe(t.sage);
    expect(declared(style, '.wize-splash-line', 'color')).toBe(t.sageDeep);
  });

  it('match the dark tokens, chosen in Settings', () => {
    const root = ":root[data-theme='dark']";
    const t = tokens(block(css, root));
    expect(declared(style, `${root}, ${root} .wize-splash`, 'background')).toBe(t.cream);
    expect(declared(style, `${root} .wize-splash`, 'color')).toBe(t.forest);
    expect(declared(style, `${root} .wize-splash-seed`, 'background')).toBe(t.sage);
    expect(declared(style, `${root} .wize-splash-line`, 'color')).toBe(t.sageDeep);
  });

  it('match the dark tokens, following the system', () => {
    const root = ":root:not([data-theme='light'])";
    const t = tokens(block(block(css, '@media (prefers-color-scheme: dark)'), root));
    const media = block(style, '@media (prefers-color-scheme: dark)');
    expect(declared(media, `${root}, ${root} .wize-splash`, 'background')).toBe(t.cream);
    expect(declared(media, `${root} .wize-splash`, 'color')).toBe(t.forest);
    expect(declared(media, `${root} .wize-splash-seed`, 'background')).toBe(t.sage);
    expect(declared(media, `${root} .wize-splash-line`, 'color')).toBe(t.sageDeep);
  });
});
