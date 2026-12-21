import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '.');
const files = readdirSync(ROOT, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(tsx|css)$/.test(f) && !f.includes('.test.'));

/** Every match of `pattern` in the interface code, as "file: match". */
function uses(pattern: RegExp, allowed: (match: RegExpMatchArray) => boolean = () => false): string[] {
  return files.flatMap((f) => [...readFileSync(join(ROOT, f), 'utf8').matchAll(pattern)].filter((m) => !allowed(m)).map((m) => `${f}: ${m[0]}`));
}

describe('style rules', () => {
  it('uses only the named text sizes in index.css', () => {
    expect(uses(/\btext-(?:xs|sm|base|lg|[2-9]?xl)\b/g)).toEqual([]);
  });

  it('draws interface icons at 16, 20 or 24 (artwork is 28 and up)', () => {
    expect(uses(/\bsize=\{(\d+)\}/g, (m) => [16, 20, 24].includes(Number(m[1])) || Number(m[1]) >= 28)).toEqual([]);
  });
});
