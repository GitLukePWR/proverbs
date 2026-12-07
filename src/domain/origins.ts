/**
 * "Where it comes from": the sections of the Book of Proverbs, as a pure
 * lookup over content supplied by the caller (see `content/origins.ts`).
 */

/** A verse position within Proverbs. */
export interface VersePosition {
  chapter: number;
  verse: number;
}

export interface OriginQuestion {
  prompt: string;
  options: [string, string, string];
  answerIndex: 0 | 1 | 2;
  /** One sentence shown after answering. */
  explanation: string;
}

/** One section of the book, from `start` to `end` inclusive. */
export interface OriginSection {
  /** Stable identifier, e.g. `or-solomon-1`. Never rename or reuse once shipped. */
  id: string;
  start: VersePosition;
  end: VersePosition;
  title: string;
  /**
   * Two or three careful, non-sectarian sentences. Reports what the text says
   * and presents scholarly views as views. Anything in double quotes is
   * verbatim World English Bible text from this section.
   */
  summary: string;
  question: OriginQuestion;
}

/** Negative if `a` comes before `b`, positive if after, 0 if the same verse. */
export function compareVerse(a: VersePosition, b: VersePosition): number {
  return a.chapter - b.chapter || a.verse - b.verse;
}

export function sectionContains(section: OriginSection, chapter: number, verse: number): boolean {
  const at = { chapter, verse };
  return compareVerse(section.start, at) <= 0 && compareVerse(at, section.end) <= 0;
}

/** The section containing Proverbs `chapter:verse`, or undefined if none does. */
export function findOrigin(
  sections: readonly OriginSection[],
  chapter: number,
  verse: number,
): OriginSection | undefined {
  if (!Number.isInteger(chapter) || !Number.isInteger(verse)) return undefined;
  return sections.find((s) => sectionContains(s, chapter, verse));
}

/** "Proverbs 10:1–22:16", "Proverbs 24:23–34", "Proverbs 30" or "Proverbs 25–29". */
export function formatOriginRange(section: OriginSection, lastVerseOf: (chapter: number) => number): string {
  const { start, end } = section;
  const wholeChapters = start.verse === 1 && end.verse === lastVerseOf(end.chapter);
  if (wholeChapters) {
    return start.chapter === end.chapter ? `Proverbs ${start.chapter}` : `Proverbs ${start.chapter}–${end.chapter}`;
  }
  if (start.chapter === end.chapter) return `Proverbs ${start.chapter}:${start.verse}–${end.verse}`;
  return `Proverbs ${start.chapter}:${start.verse}–${end.chapter}:${end.verse}`;
}
