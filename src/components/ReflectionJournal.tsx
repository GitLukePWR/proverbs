import { PenLine, Plus } from 'lucide-react';
import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import { services } from '../app/services';
import { isEntryEmpty, PROMPT_LABELS } from '../domain/journal';
import { prefersReducedMotion } from '../platform/scroll';
import type { DateKey, JournalEntry, PromptKey, Proverb, ReflectionPrompts } from '../domain/types';
import { PROMPT_KEYS } from '../domain/types';
import { useReflectionDraft } from '../hooks/useReflectionDraft';
import { AutoTextarea } from './AutoTextarea';
import { EntryFooter } from './EntryFooter';
import { useFocusCelebrationHold } from '../hooks/useProgress';
import { SaveIndicator, SaveProblem } from './SaveIndicator';
import { StorageWarning } from './StorageWarning';
import type { CaretPlace } from './journal/journalVisit';
import { useToast } from './Toast';

/**
 * A request to start an answer with some text, applied only if that answer is
 * empty. Notes are free-form, so a notes request is added on a new line after
 * anything already there. Nothing the user wrote is ever replaced.
 */
export interface JournalPrefill {
  key: PromptKey | 'notes';
  text: string;
  /** Changes for each new request, so repeated clicks re-focus the field. */
  nonce: number;
}

interface Props {
  proverb: Proverb;
  entry: JournalEntry | undefined;
  dailyDate: DateKey | null;
  /** Prompts to show; defaults to the proverb's. Past entries pass their snapshot. */
  prompts?: ReflectionPrompts;
  title?: string;
  prefill?: JournalPrefill | null;
  anchorId?: string;
  /**
   * Quick days: show the one reflect question (plus anything already
   * written), with the rest a tap away. Nothing is ever hidden once answered.
   */
  compact?: boolean;
  /**
   * Opened by tapping Edit: start in the first answer already written, or at
   * the place returned (read once the editor has opened) to carry on there.
   */
  openAt?: () => CaretPlace | null;
  /** Shows a Done button, which leaves the editor once the writing is kept. */
  onDone?: () => void;
}

/** `scroll-mt-24`, the room kept above for the sticky header. */
const SCROLL_MARGIN = 96;

/**
 * Guided reflection: the three prompts, each with its own answer field, plus
 * free notes. Autosaves to the device. Remount (via `key`) to switch entries.
 */
export function ReflectionJournal({ proverb, entry, dailyDate, prompts = proverb.prompts, title = 'Your Reflection', prefill, anchorId, compact = false, openAt, onDone }: Props) {
  const draft = useReflectionDraft({ proverb, entry, dailyDate });
  const baseId = useId();
  const warningId = services.storageIsPersistent ? undefined : `${baseId}-warning`;
  const toast = useToast();
  const sectionRef = useRef<HTMLElement>(null);
  // An achievement reached by writing waits until the writer leaves the editor.
  const focusHold = useFocusCelebrationHold();
  const { setAnswer, setNotes } = draft;
  const [expanded, setExpanded] = useState(false);
  // Worked out once, so the heading never changes under someone writing.
  const [startedWritten] = useState(() => !!entry && !isEntryEmpty(entry));
  const reopened = startedWritten || draft.adopted;
  // Worked out once, so clearing an answer never removes the field you're typing in.
  const [startKeys] = useState(() => PROMPT_KEYS.filter((k) => k === 'reflect' || draft.answers[k].trim() || prefill?.key === k));
  const [startNotes] = useState(() => !!draft.notes.trim() || prefill?.key === 'notes');
  // A later notes request on a Quick day brings the notes field into view.
  const [notesRequested, setNotesRequested] = useState(false);
  if (prefill?.key === 'notes' && !notesRequested) setNotesRequested(true);
  const showAll = !compact || expanded || draft.adopted;
  const visibleKeys = showAll ? PROMPT_KEYS : startKeys;
  const showNotes = showAll || startNotes || notesRequested;
  const hiddenCount = PROMPT_KEYS.length - visibleKeys.length + (showNotes ? 0 : 1);

  const showMore = () => {
    const firstHidden = PROMPT_KEYS.find((k) => !visibleKeys.includes(k));
    setExpanded(true);
    // Land on the first newly shown field once it renders.
    window.setTimeout(() => document.getElementById(firstHidden ? `${baseId}-${firstHidden}` : `${baseId}-notes`)?.focus(), 0);
  };

  // Start the requested answer with the given text, but never overwrite what
  // the user has already written (notes are added to, once). Either way,
  // bring them to the field. Reads the latest draft without re-running.
  const applyPrefill = useEffectEvent(() => {
    if (!prefill) return;
    const { key, text } = prefill;
    const existing = key === 'notes' ? draft.notes : draft.answers[key];
    const applied = key === 'notes' || !existing.trim();
    // Suggested text is shown, not saved: it is kept once the user writes.
    if (key === 'notes') {
      // Repeat requests (e.g. after switching views) never add the line twice.
      if (!existing.includes(text.trim())) setNotes(existing.trim() ? `${existing.trimEnd()}\n\n${text}` : text, { save: false });
    } else if (applied) setAnswer(key, text, { save: false });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    sectionRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(() => {
      // Looked up after the render, in case the field has only just been shown.
      const field = document.getElementById(`${baseId}-${key}`) as HTMLTextAreaElement | null;
      if (!field) return;
      field.focus({ preventScroll: true });
      const end = field.value.length;
      field.setSelectionRange(end, end);
    }, reduce ? 0 : 350);
    if (!applied) toast('Your existing reflection was kept as it is');
  });

  // Only react to new requests (each has a new nonce).
  const prefillNonce = prefill?.nonce;
  useEffect(() => {
    if (prefillNonce !== undefined) applyPrefill();
  }, [prefillNonce]);

  // Decided when it opens. A first save would otherwise add a line here just as you leave the
  // field for the button below, and move that button from under your finger.
  const [opened] = useState({ started: !!draft.createdAt, edited: draft.savedAt !== draft.createdAt });

  const focusFirstAnswer = useEffectEvent(() => {
    if (!openAt) return;
    const fieldFor = (part: string) => document.getElementById(`${baseId}-${part}`) as HTMLTextAreaElement | null;
    const place = openAt();
    const left = place && fieldFor(place.part);
    if (place && left) {
      left.setSelectionRange(place.start, place.end);
      left.focus({ preventScroll: true });
      // Words the last editor saved only as it closed arrive just after this,
      // and move the caret to their end. The new layout has its height by then too.
      requestAnimationFrame(() => {
        if (document.activeElement !== left) return;
        if (left.selectionStart === left.value.length) left.setSelectionRange(place.start, place.end);
        const { top, bottom } = left.getBoundingClientRect();
        if (top < SCROLL_MARGIN || bottom > window.innerHeight) left.closest('li')?.scrollIntoView({ block: 'start' });
      });
      return;
    }
    const first = [...PROMPT_KEYS, 'notes' as const].find((k) => (k === 'notes' ? draft.notes : draft.answers[k]).trim()) ?? visibleKeys[0];
    const field = fieldFor(first ?? 'notes');
    const section = sectionRef.current;
    if (!field || !section) return;
    // The heading at the top if the answer fits under it, or else its question.
    const fitsUnder = (el: Element) => field.getBoundingClientRect().bottom - el.getBoundingClientRect().top + SCROLL_MARGIN <= window.innerHeight;
    const question = field.closest('li') ?? section;
    const top = fitsUnder(section) ? section : question;
    // At the end of the words, ready to add to them, unless that would be off the screen.
    const caret = fitsUnder(top) ? field.value.length : 0;
    field.setSelectionRange(caret, caret);
    field.focus({ preventScroll: true });
    top.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  });
  useEffect(() => focusFirstAnswer(), []);

  // Leaving the editor shows the saved entry, so never leave while the latest words aren't in it.
  const done = () => {
    if (draft.flush()) onDone?.();
    else toast('Not saved yet, so the editor stays open');
  };

  return (
    <section ref={sectionRef} id={anchorId} aria-labelledby={`${baseId}-title`} {...focusHold} className="card @container scroll-mt-24 p-card">
      <header className="flex flex-col gap-x-4 gap-y-2 @xl:flex-row @xl:items-start @xl:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <PenLine size={16} className="text-sage-deep" aria-hidden />
            <h2 id={`${baseId}-title`} className="eyebrow">
              {title}
            </h2>
          </div>
          <p className="mt-2 font-serif text-title text-forest">{reopened ? 'What you wrote' : showAll ? 'Sit with it for a few minutes.' : 'Start with one question.'}</p>
        </div>
        <SaveIndicator status={draft.status} savedAt={draft.savedAt} />
      </header>

      {!services.storageIsPersistent && <StorageWarning id={warningId} className="mt-5" />}

      <ol className="mt-7 space-y-7">
        {visibleKeys.map((key, index) => {
          const fieldId = `${baseId}-${key}`;
          return (
            <li key={key} className="scroll-mt-24">
              <label htmlFor={fieldId} className="block">
                <span className="flex items-baseline gap-2">
                  <span className="font-serif text-body-sm italic text-sage-deep" aria-hidden>
                    {index + 1}.
                  </span>
                  <span className="text-micro font-semibold uppercase tracking-[0.14em] text-muted">{PROMPT_LABELS[key]}</span>
                </span>
                <span className="mt-1.5 block text-lead leading-snug text-ink text-pretty">{prompts[key]}</span>
              </label>
              <AutoTextarea
                id={fieldId}
                data-answer={key}
                rows={3}
                aria-describedby={warningId}
                value={draft.answers[key]}
                onChange={(e) => draft.setAnswer(key, e.target.value)}
                onBlur={draft.flush}
                placeholder="Write freely…"
                className="field mt-3 min-h-[6.5rem] resize-none leading-relaxed"
              />
            </li>
          );
        })}
        {showNotes && (
          <li className="scroll-mt-24">
            <label htmlFor={`${baseId}-notes`} className="block">
              <span className="text-micro font-semibold uppercase tracking-[0.14em] text-muted">Anything else</span>
              <span className="mt-1.5 block text-body-sm text-muted">A prayer, a reminder, or whatever is on your mind. Optional.</span>
            </label>
            <AutoTextarea
              id={`${baseId}-notes`}
              data-answer="notes"
              rows={2}
              aria-describedby={warningId}
              value={draft.notes}
              onChange={(e) => draft.setNotes(e.target.value)}
              onBlur={draft.flush}
              placeholder="Notes"
              className="field mt-3 min-h-[4.5rem] resize-none leading-relaxed"
            />
          </li>
        )}
      </ol>

      {hiddenCount > 0 && (
        <button type="button" className="mt-5 inline-flex min-h-11 items-center gap-2 text-body-sm font-medium text-forest hover:underline" onClick={showMore}>
          <Plus size={16} aria-hidden /> More questions and notes
        </button>
      )}

      <SaveProblem status={draft.status} />

      {onDone && (
        <button type="button" className="btn-primary mt-6 w-full sm:w-auto sm:min-w-32" onClick={done}>
          Done
        </button>
      )}

      <EntryFooter createdAt={opened.started ? draft.createdAt : undefined} updatedAt={opened.edited ? draft.savedAt : undefined} />
    </section>
  );
}
