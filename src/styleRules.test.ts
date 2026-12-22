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

  it('pads every card with the one card padding (p-card, px-card)', () => {
    // The lesson, onboarding and level-check cards are laid out with their own action bar.
    const own = /^components[\\/](lesson|onboarding)[\\/]/;
    expect(uses(/(?<=["'` ])card [^"'`\n]*?\b(?:p|px)-\d[\d.]*/g).filter((u) => !own.test(u))).toEqual([]);
  });

  it('uses the shared Select for every menu', () => {
    expect(uses(/<select\b/g)).toEqual(['components/Select.tsx: <select']);
  });

  it('keeps clay for errors and deletion', () => {
    // A file here shows an error or deletes something. Good news and rewards are sage.
    const allowed = ['DataSettings', 'JournalEntryDetail', 'PremiumScreen', 'SaveIndicator', 'SettingsScreen', 'StorageWarning'];
    const files = uses(/\b(?:bg|text|border|accent|fill|stroke)-clay\b/g).map((u) => u.split(':')[0]!);
    expect([...new Set(files)].filter((f) => f !== 'index.css' && !allowed.some((a) => f.endsWith(`${a}.tsx`)))).toEqual([]);
  });
});
