/**
 * Typographic quotes. Content is written with straight quotes and
 * apostrophes (easy to type, and what the content tests compare); it is
 * turned into curly ones here, once, as it leaves the content library
 * (`content/library.ts`, `scenarioLibrary.ts`, `origins.ts`,
 * `journeys.ts`), so every
 * screen, exercise and share text shows the same finished text.
 *
 * Never apply this to what a user wrote: their words stay as they typed them.
 */

/** What an opening quote can follow: nothing, a space, an opening bracket, a dash, or another opening quote. */
const OPENS_AFTER = /[\s([{—–\-/“‘]/;

/** Words that start with a dropped letter, whose mark is always an apostrophe: ’tis, ’em, ’90s. */
const ELISION = /^(?:\d0s|tis|twas|twere|em|til|cause)\b/i;

/** Straight quotes and apostrophes as curly ones. Text that is already curly is unchanged. */
export function curlyQuotes(text: string): string {
  if (!/["']/.test(text)) return text;
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const char = text.charAt(i);
    if (char !== '"' && char !== "'") {
      out += char;
      continue;
    }
    const before = out.slice(-1);
    const after = text.slice(i + 1);
    const opens = (before === '' || OPENS_AFTER.test(before)) && /^\S/.test(after);
    if (char === '"') out += opens ? '“' : '”';
    else out += opens && !ELISION.test(after) ? '‘' : '’';
  }
  return out;
}

/** A copy of a content record with every piece of text in it made curly (see `curlyQuotes`). */
export function curlyContent<T>(value: T): T {
  if (typeof value === 'string') return curlyQuotes(value) as T;
  if (Array.isArray(value)) return value.map((v: unknown) => curlyContent(v)) as T;
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, curlyContent<unknown>(v)])) as T;
  }
  return value;
}
