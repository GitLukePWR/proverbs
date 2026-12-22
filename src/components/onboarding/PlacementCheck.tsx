import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { placementLesson } from '../../content/lessons';
import { DIFFICULTY_LABELS, placementResult, type Familiarity } from '../../domain/difficulty';
import { DIFFICULTIES, type Difficulty, type ExerciseItem, type GradeResult } from '../../domain/exercises';
import { playSound, type SoundName } from '../../platform/sound';
import { usePreferences } from '../../hooks/useStores';
import { LessonPlayer } from '../lesson/LessonPlayer';

type Stage = 'offer' | 'check';

/** The second tap of a double tap: it was meant for Next on the step before, which these buttons can take the place of. */
const isRepeat = (event: MouseEvent) => event.detail > 1;

interface Props {
  /** Above the offer's heading, e.g. "Step 4 of 4". */
  eyebrow: string;
  /** Where lessons start if the check is skipped (from familiarity, or the current level). */
  fallback: Difficulty;
  /** Skip the check, keeping `fallback`. */
  onSkip: () => void;
  skipLabel: string;
  /** The check is finished: start at `level`. */
  onDone: (level: Difficulty) => void;
  finishLabel: string;
  /** Back to the previous step, if there is one. */
  onBack?: () => void;
  /** More words under the offer's heading. */
  children?: ReactNode;
  /** Move focus to the offer's heading when it first appears (a new step in a flow). */
  focusOnMount?: boolean;
  /** "How well do you know Proverbs?": someone new is never placed above Standard. */
  familiarity?: Familiarity | null;
  /** The offer's heading level: 1 where it is the page's title (onboarding), 2 under a page header. */
  headingLevel?: 1 | 2;
  /** The line about skipping (default: where lessons start if it is skipped). */
  skipNote?: string;
  /** Start at the first question: the offer was already taken up. Leaving then skips. */
  immediate?: boolean;
  /** Told when the questions start and stop (so a surrounding flow can hide its own close button). */
  onCheckingChange?: (checking: boolean) => void;
}

const LABELS = {
  region: 'Level check',
  close: 'Leave the level check',
  progress: 'Level check progress',
  finishItem: 'See your level',
};

const RESULT_MESSAGES: Record<Difficulty, string> = {
  1: 'A gentle start: fewer options while the proverbs become familiar. Lessons step up as your answers grow stronger.',
  2: 'A steady start, with some close calls. Lessons adjust as you go, up or down.',
  3: 'You know your Proverbs. Lessons will stretch you with close calls, and ease off if they need to.',
};

/**
 * The optional placement: an offer (try three questions, or skip), then
 * three ordinary exercises at rising difficulty in the lesson player, then
 * the starting level. Nothing is recorded as practice: only the level the
 * caller saves (see `buildPlacementFrom`).
 */
export function PlacementCheck({ eyebrow, fallback, onSkip, skipLabel, onDone, finishLabel, onBack, children, focusOnMount = false, onCheckingChange, skipNote, familiarity = null, headingLevel = 2, immediate = false }: Props) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  const prefs = usePreferences();
  const [stage, setStage] = useState<Stage>(immediate ? 'check' : 'offer');
  // A fresh run each time the check starts, so leaving and trying again starts at question 1.
  const [run, setRun] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<string, boolean | null>>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const lesson = placementLesson();
  const shown = useRef(stage);

  useEffect(() => {
    if (focusOnMount) headingRef.current?.focus();
    // Only on first appearance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Coming back to the offer (leaving the check) puts focus on its heading.
  useEffect(() => {
    if (shown.current === stage) return;
    shown.current = stage;
    if (stage === 'offer') headingRef.current?.focus();
  }, [stage]);

  useEffect(() => onCheckingChange?.(stage === 'check'), [stage, onCheckingChange]);

  const level = placementResult(
    lesson.items.map((item) => outcomes[item.id] ?? null),
    familiarity,
  );

  if (stage === 'check') {
    const record = (item: ExerciseItem, _answer: unknown, result: GradeResult) => setOutcomes((prev) => ({ ...prev, [item.id]: result.correct }));
    const sound = (name: SoundName) => {
      if (prefs.sounds) playSound(name);
    };
    return (
      <LessonPlayer
        key={run}
        lesson={lesson}
        attempts={[]}
        onRecord={record}
        onClose={() => (immediate ? onSkip() : setStage('offer'))}
        onFinish={() => onDone(level)}
        finishLabel={finishLabel}
        onSound={sound}
        stats={false}
        labels={{ ...LABELS, completeTitle: `You’ll start on ${DIFFICULTY_LABELS[level].label}`, completeMessage: () => RESULT_MESSAGES[level] }}
        reward={<LevelScale level={level} />}
      />
    );
  }

  return (
    <section aria-labelledby={headingId} className="card px-5 py-6 md:px-8 md:py-7">
      <p className="eyebrow">{eyebrow}</p>
      <Heading ref={headingRef} id={headingId} tabIndex={-1} className="mt-1 font-serif text-display-sm leading-tight text-forest outline-none text-balance md:text-display">
        Find your level
      </Heading>
      <p className="mt-3 text-ui leading-relaxed text-muted text-pretty">
        Three quick questions, from easy to harder, set where your lessons start. They aren’t saved as practice, and there’s nothing to lose.
      </p>
      {children}
      <ul className="mt-5 space-y-2.5 text-body-sm text-ink" aria-label="The three questions">
        {['What a verse means', 'The missing word', 'Which proverb says this?'].map((text, i) => (
          <li key={text} className="flex items-center gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-wash text-caption font-semibold text-forest" aria-hidden>
              {i + 1}
            </span>
            {text}
          </li>
        ))}
      </ul>
      <p className="mt-5 text-caption leading-relaxed text-muted">
        {skipNote ?? `Skip it and you’ll start on ${DIFFICULTY_LABELS[fallback].label}. Either way, lessons adjust as you go.`}
      </p>
      <div className={`mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center ${onBack ? 'sm:justify-between' : 'sm:justify-end'}`}>
        {onBack && (
          <button type="button" className="btn-quiet hidden sm:inline-flex" onClick={(event) => !isRepeat(event) && onBack()}>
            <ArrowLeft size={16} aria-hidden /> Back
          </button>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <button type="button" className="btn-quiet" onClick={(event) => !isRepeat(event) && onSkip()}>
            {skipLabel}
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={(event) => {
              if (isRepeat(event)) return;
              setOutcomes({});
              setRun((r) => r + 1);
              setStage('check');
            }}
          >
            Try three questions <ArrowRight size={16} aria-hidden />
          </button>
        </div>
        {onBack && (
          <button type="button" className="btn-quiet sm:hidden" onClick={(event) => !isRepeat(event) && onBack()}>
            <ArrowLeft size={16} aria-hidden /> Back
          </button>
        )}
      </div>
    </section>
  );
}

/** The three levels in a row, the given one marked. */
export function LevelScale({ level }: { level: Difficulty }) {
  return (
    <ol className="mx-auto grid max-w-md grid-cols-3 gap-2" aria-label="Lesson levels">
      {DIFFICULTIES.map((d) => {
        const current = d === level;
        return (
          <li
            key={d}
            aria-current={current ? 'step' : undefined}
            className={`flex flex-col items-center gap-1.5 rounded-2xl px-2 py-3 text-body-sm ${current ? 'bg-sage-deep font-semibold text-cream' : 'bg-sage-wash/70 text-muted'}`}
          >
            <span className="flex items-end gap-0.5" aria-hidden>
              {DIFFICULTIES.map((bar) => (
                <span key={bar} className={`w-1.5 rounded-full ${bar <= d ? (current ? 'bg-cream' : 'bg-sage-deep') : current ? 'bg-cream/35' : 'bg-line-strong'}`} style={{ height: `${6 + bar * 4}px` }} />
              ))}
            </span>
            <span>
              {DIFFICULTY_LABELS[d].label}
              {current && <span className="sr-only">, your level</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
