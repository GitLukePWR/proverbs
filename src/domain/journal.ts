import { normalise } from './search';
import { formatLongDate, formatDateTime } from './dates';
import { getTranslationName } from './translationNames';
import type { DateKey, FollowThroughOutcome, JournalEntry, PromptKey, Proverb, ReflectionAnswers } from './types';
import { PROMPT_KEYS } from './types';

export const EMPTY_ANSWERS: ReflectionAnswers = { understand: '', reflect: '', act: '' };

export const PROMPT_LABELS: Record<keyof ReflectionAnswers, string> = {
  understand: 'Understand',
  reflect: 'Reflect',
  act: 'Act',
};

export function createId(prefix = 'je'): string {
  const random =
    typeof globalThis.crypto?.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${random}`;
}

export interface NewEntryInput {
  proverb: Proverb;
  dailyDate: DateKey | null;
  writtenOn: DateKey;
  now: Date;
  answers?: Partial<ReflectionAnswers>;
  notes?: string;
}

export function createEntry({ proverb, dailyDate, writtenOn, now, answers, notes }: NewEntryInput): JournalEntry {
  const iso = now.toISOString();
  return {
    id: createId(),
    proverbId: proverb.id,
    proverbReference: proverb.reference,
    snapshot: { text: proverb.text, translationId: proverb.translationId, prompts: { ...proverb.prompts } },
    dailyDate,
    writtenOn,
    createdAt: iso,
    updatedAt: iso,
    answers: { ...EMPTY_ANSWERS, ...answers },
    notes: notes ?? '',
  };
}

export function isEntryEmpty(entry: Pick<JournalEntry, 'answers' | 'notes'>): boolean {
  return PROMPT_KEYS.every((k) => !entry.answers[k].trim()) && !entry.notes.trim();
}

/** The user's words in an entry, without its dates and snapshot. */
export type EntryWords = Pick<JournalEntry, 'answers' | 'notes'>;

export function sameWords(a: EntryWords, b: EntryWords): boolean {
  return a.notes === b.notes && PROMPT_KEYS.every((k) => a.answers[k] === b.answers[k]);
}

function mergeText(base: string, mine: string, theirs: string): string {
  if (theirs === base || mine === theirs) return mine;
  if (mine === base) return theirs;
  if (mine.includes(theirs)) return mine;
  if (theirs.includes(mine)) return theirs;
  // Both added to the same start: keep that start once, then each addition.
  const added = base.trim() && mine.startsWith(base) && theirs.startsWith(base) ? mine.slice(base.length) : mine;
  return `${theirs.trimEnd()}\n\n${added.trim()}`;
}

/**
 * Two edits of one entry, both begun from `base` (the same entry open in two
 * tabs). Each answer takes whichever side changed it; one changed on both
 * sides keeps both texts, so neither writer's words are lost.
 */
export function mergeWords(base: EntryWords, mine: EntryWords, theirs: EntryWords): EntryWords {
  const answer = (k: PromptKey) => mergeText(base.answers[k], mine.answers[k], theirs.answers[k]);
  return {
    answers: { understand: answer('understand'), reflect: answer('reflect'), act: answer('act') },
    notes: mergeText(base.notes, mine.notes, theirs.notes),
  };
}

/** One part of an entry: an answer to a prompt, or the free notes. */
export type EntryPart = PromptKey | 'notes';

/**
 * The first non-empty part of an entry in the given order, trimmed, or null
 * when every part in the order is empty. Used to quote the user's own words
 * back to them (Looking back, journey recaps).
 */
export function entryExcerpt(entry: Pick<JournalEntry, 'answers' | 'notes'>, order: readonly EntryPart[]): { part: EntryPart; text: string } | null {
  for (const part of order) {
    const text = (part === 'notes' ? entry.notes : entry.answers[part]).trim();
    if (text) return { part, text };
  }
  return null;
}

/** The parts of an entry with something in them, trimmed, in the order they were asked. For reading it back. */
export function writtenParts(entry: Pick<JournalEntry, 'answers' | 'notes'>): { part: EntryPart; text: string }[] {
  return ([...PROMPT_KEYS, 'notes'] as const).flatMap((part) => entryExcerpt(entry, [part]) ?? []);
}

/** An entry in a list: your own words, and the plan you made. Either can be empty. */
export interface EntryPreview {
  words: string;
  plan: string;
}

/**
 * What a list shows of an entry. One answer only, so two never run together:
 * your own situation (Reflect) before your reading of the proverb
 * (Understand), then notes. What you meant to do (Act) is kept apart.
 */
export function entryPreview(entry: Pick<JournalEntry, 'answers' | 'notes'>, maxLength = 160): EntryPreview {
  const shorten = (part: string) => {
    const text = part.trim().replace(/\s+/g, ' ');
    return text.length > maxLength ? `${text.slice(0, maxLength - 1).trimEnd()}…` : text;
  };
  return {
    words: shorten(entryExcerpt(entry, ['reflect', 'understand', 'notes'])?.text ?? ''),
    plan: shorten(entry.answers.act),
  };
}

/** Entries (already sorted) in runs by the month of the day they belong to, e.g. "2026-12". */
export function groupByMonth(entries: readonly JournalEntry[]): { month: string; entries: JournalEntry[] }[] {
  const groups: { month: string; entries: JournalEntry[] }[] = [];
  for (const entry of entries) {
    const month = entryDay(entry).slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.entries.push(entry);
    else groups.push({ month, entries: [entry] });
  }
  return groups;
}

/** Newest first, by the day it belongs to, then by last edit. */
export function sortEntries(entries: readonly JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) => {
    const dayA = a.dailyDate ?? a.writtenOn;
    const dayB = b.dailyDate ?? b.writtenOn;
    if (dayA !== dayB) return dayA < dayB ? 1 : -1;
    return a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0;
  });
}

export function entryDay(entry: JournalEntry): DateKey {
  return entry.dailyDate ?? entry.writtenOn;
}

/**
 * The day of the user's first saved reflection, or null before there is one.
 * The day it was written, not the day it belongs to: catching up on an old
 * proverb is not reflecting since then. Days after `today` (a clock that was
 * wrong) are ignored.
 */
export function reflectingSince(entries: readonly JournalEntry[], today: DateKey): DateKey | null {
  let first: DateKey | null = null;
  for (const e of entries) {
    if (isEntryEmpty(e) || e.writtenOn > today) continue;
    if (first === null || e.writtenOn < first) first = e.writtenOn;
  }
  return first;
}

export interface EntryFilter {
  text?: string;
  proverbId?: string | null;
  month?: string | null; // YYYY-MM
}

export function filterEntries(entries: readonly JournalEntry[], filter: EntryFilter): JournalEntry[] {
  const terms = normalise(filter.text ?? '').split(/\s+/).filter(Boolean);
  return entries.filter((e) => {
    if (filter.proverbId && e.proverbId !== filter.proverbId) return false;
    if (filter.month && !entryDay(e).startsWith(filter.month)) return false;
    if (terms.length === 0) return true;
    const hay = normalise([e.proverbReference, e.snapshot.text, ...PROMPT_KEYS.map((k) => e.answers[k]), e.notes].join(' '));
    return terms.every((t) => hay.includes(t));
  });
}

/** Fewer entries than this fit in a couple of screens: search is enough, and filters would only be clutter. */
export const FILTERS_FROM_ENTRIES = 8;

/** Whether a filter is worth offering: enough entries, and more than one thing to choose between. */
export function filterIsUseful(entryCount: number, choices: number): boolean {
  return entryCount >= FILTERS_FROM_ENTRIES && choices > 1;
}

/** How the journal names a plan's outcome, once the user has said (see followThrough.ts). */
export const FOLLOW_THROUGH_STATUS: Record<FollowThroughOutcome, string> = {
  tried: 'Plan tried',
  partly: 'Plan partly tried',
  'not-yet': 'Plan not tried yet',
};

export function entriesToMarkdown(entries: readonly JournalEntry[]): string {
  const lines: string[] = ['# Wize journal', '', `Exported ${new Date().toISOString()}`, ''];
  for (const e of sortEntries(entries)) {
    lines.push(`## ${e.proverbReference} — ${formatLongDate(entryDay(e), 'en-GB')}`, '');
    lines.push(`> ${e.snapshot.text}`, `> — ${e.proverbReference} (${getTranslationName(e.snapshot.translationId)})`, '');
    for (const k of PROMPT_KEYS) {
      if (!e.answers[k].trim()) continue;
      lines.push(`**${PROMPT_LABELS[k]}: ${e.snapshot.prompts[k]}**`, '', e.answers[k].trim(), '');
    }
    if (e.notes.trim()) lines.push('**Notes**', '', e.notes.trim(), '');
    if (e.followThrough) lines.push(`_${FOLLOW_THROUGH_STATUS[e.followThrough.outcome]} (said ${formatLongDate(e.followThrough.on, 'en-GB')})_`, '');
    lines.push(`_Last edited ${formatDateTime(e.updatedAt, 'en-GB')}_`, '', '---', '');
  }
  return lines.join('\n');
}
