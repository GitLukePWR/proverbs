import { X } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { grade, type ExerciseAnswer, type ExerciseItem, type GradeResult, type Lesson } from '../../domain/exercises';
import type { Attempt } from '../../domain/learning';
import {
  answerForNumberKey,
  checkLabel,
  feedbackFor,
  isAnswerReady,
  lessonProgress,
  lessonSummary,
  PHASE_LABELS,
  type ItemOutcome,
  type LessonSummary,
} from '../../domain/lessonRun';
import type { SoundName } from '../../platform/sound';
import { ExerciseView } from './Exercises';
import { FeedbackSheet } from './FeedbackSheet';
import { LessonComplete } from './LessonComplete';
import { useCelebrationHold } from '../../hooks/useProgress';

interface Props {
  lesson: Lesson;
  /** Attempts already recorded (the learning record); answered items are skipped. */
  attempts: readonly Attempt[];
  /**
   * Save an answer. May throw if storage is unavailable: the lesson still
   * moves on, and the caller says what happened.
   */
  onRecord: (item: ExerciseItem, answer: ExerciseAnswer, result: GradeResult) => void;
  onClose: () => void;
  /** Leave the finished lesson for what comes next. */
  onFinish: () => void;
  finishLabel: string;
  /** Called for each sound cue; the caller decides whether sounds are on. */
  onSound?: (sound: SoundName) => void;
  /** Shown on the finish screen (Live It Today). */
  takeaway?: ReactNode;
  /** XP earned, shown on the finish screen (LessonReward). */
  reward?: ReactNode;
  /** Words that name what is being played (a lesson by default; a review passes its own). */
  labels?: Partial<PlayerLabels>;
  /** Show the figures on the finish screen (default). */
  stats?: boolean;
}

export interface PlayerLabels {
  /** The player's accessible name. */
  region: string;
  close: string;
  progress: string;
  /** The last Continue. */
  finishItem: string;
  /** The finish screen's heading. */
  completeTitle: string;
  /** The finish screen's line under the heading. */
  completeMessage?: (summary: LessonSummary) => string;
}

const LESSON_LABELS: PlayerLabels = {
  region: 'Today’s lesson',
  close: 'Leave the lesson for now',
  progress: 'Lesson progress',
  finishItem: 'Finish the lesson',
  completeTitle: 'Lesson complete',
};

const isTextField = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

/**
 * One lesson, one exercise at a time: a progress bar, the exercise, Check,
 * then a feedback sheet with Continue, and a finish screen. Number keys pick
 * an option and Enter checks or continues. Focus follows the lesson: to each
 * new exercise, to the feedback when it opens, and to the finish.
 */
export function LessonPlayer({ lesson, attempts, onRecord, onClose, onFinish, finishLabel, onSound, takeaway, reward, labels: labelOverrides, stats = true }: Props) {
  const labels = { ...LESSON_LABELS, ...labelOverrides };
  const [local, setLocal] = useState<ReadonlyMap<string, ItemOutcome>>(() => new Map());
  const progress = lessonProgress(lesson, attempts, local);
  // The item on screen. Fixed while its feedback shows, even though it now counts as answered.
  const [index, setIndex] = useState(() => progress.nextIndex);
  const [answer, setAnswer] = useState<ExerciseAnswer | null>(null);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [finishedHere, setFinishedHere] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [sheetHeight, setSheetHeight] = useState(0);

  const rootRef = useRef<HTMLElement>(null);
  const promptRef = useRef<HTMLHeadingElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const completeRef = useRef<HTMLHeadingElement>(null);
  const promptId = useId();

  const item = index >= 0 ? lesson.items[index] : undefined;
  // Achievement toasts wait while an exercise is on screen; the finish shows them itself.
  useCelebrationHold(item !== undefined);
  const feedback = useMemo(() => (item && result ? feedbackFor(item, result) : null), [item, result]);
  const ready = item ? isAnswerReady(item, answer) : false;

  // Each new exercise (and the finish) starts at the top of the lesson, with focus on its question.
  useEffect(() => {
    const target = index === -1 ? completeRef.current : promptRef.current;
    const top = rootRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight / 2) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.max(0, window.scrollY + top - 96), behavior: reduce ? 'auto' : 'smooth' });
    }
    target?.focus({ preventScroll: true });
  }, [index]);

  // Feedback takes focus as it opens.
  useEffect(() => {
    if (feedback) sheetRef.current?.focus({ preventScroll: true });
  }, [feedback]);

  // Leave room below the lesson for the sheet, so nothing is hidden under it.
  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) {
      setSheetHeight(0);
      return;
    }
    setSheetHeight(sheet.offsetHeight);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setSheetHeight(sheet.offsetHeight));
    observer.observe(sheet);
    return () => observer.disconnect();
  }, [feedback]);

  // Set as soon as an answer is checked, so a double click can't check (or play a sound) twice.
  const checking = useRef(false);
  const check = () => {
    if (checking.current || !item || result || !isAnswerReady(item, answer)) return;
    checking.current = true;
    const graded = grade(item, answer);
    const shown = feedbackFor(item, graded);
    setResult(graded);
    setLocal((prev) => new Map(prev).set(item.id, item.type === 'apply' ? null : graded.correct));
    setAnnouncement(shown.announcement);
    onSound?.(shown.tone === 'right' ? 'correct' : shown.tone === 'not-quite' ? 'notQuite' : 'reflect');
    onRecord(item, answer, graded);
  };

  const advance = () => {
    if (!result) return;
    // The next unanswered item (answers from another tab are skipped too).
    const next = lessonProgress(lesson, attempts, local).nextIndex;
    checking.current = false;
    setResult(null);
    setAnswer(null);
    setAnnouncement('');
    if (next === -1) {
      setFinishedHere(true);
      onSound?.('complete');
    }
    setIndex(next);
  };

  // Keyboard: number keys pick an option, Enter checks or continues.
  const keyState = useRef({ check, advance, item, result, answer });
  useLayoutEffect(() => {
    keyState.current = { check, advance, item, result, answer };
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || isTextField(event.target)) return;
      const { item: current, result: checked, answer: chosen } = keyState.current;
      if (!current) return;
      if (event.key === 'Enter') {
        const target = event.target instanceof HTMLElement ? event.target : null;
        const option = target?.closest<HTMLElement>('[data-lesson-option]');
        // Enter on a link or another button does what that control does; on an
        // unchosen option it chooses it. Anywhere else it is the main action.
        if (option ? !checked && option.dataset.lessonOption !== chosen : target?.closest('a, button')) return;
        event.preventDefault();
        if (checked) keyState.current.advance();
        else keyState.current.check();
        return;
      }
      if (checked) return;
      const picked = answerForNumberKey(current, event.key);
      if (picked !== null) {
        event.preventDefault();
        setAnswer(picked);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!item) {
    return (
      <section ref={rootRef} aria-label={labels.region} className="space-y-5">
        {/* The same close control, in the same place, as during the lesson: the finish is never a one-way door. */}
        <div className="flex items-center">
          <button type="button" className="icon-btn -ml-2.5 text-muted hover:text-forest" onClick={onClose} aria-label={`Close: ${labels.region}`}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <LessonComplete
          ref={completeRef}
          title={labels.completeTitle}
          message={labels.completeMessage}
          summary={lessonSummary(progress)}
          celebrate={finishedHere}
          reward={reward}
          finishLabel={finishLabel}
          onFinish={onFinish}
          stats={stats}
        >
          {takeaway}
        </LessonComplete>
      </section>
    );
  }

  const position = Math.min(progress.answered, progress.total);
  return (
    <section ref={rootRef} aria-label={labels.region} style={{ paddingBottom: sheetHeight ? sheetHeight + 16 : undefined }}>
      <div className="flex items-center gap-3">
        <button type="button" className="icon-btn -ml-2.5 shrink-0 text-muted hover:text-forest" onClick={onClose} aria-label={labels.close}>
          <X size={20} aria-hidden />
        </button>
        <div
          role="progressbar"
          aria-label={labels.progress}
          aria-valuemin={0}
          aria-valuemax={progress.total}
          aria-valuenow={position}
          aria-valuetext={`${position} of ${progress.total} done`}
          className="h-2.5 flex-1 overflow-hidden rounded-full bg-line"
        >
          <div
            className="h-full origin-left rounded-full bg-sage-deep transition-transform duration-[var(--motion-slow)] ease-settle"
            style={{ transform: `scaleX(${progress.total ? position / progress.total : 0})` }}
          />
        </div>
        <span className="min-w-[3.25rem] text-right text-caption font-medium tabular-nums text-muted" aria-hidden>
          {position} / {progress.total}
        </span>
      </div>

      <div key={item.id} className="animate-step-in mt-6 space-y-5" data-item-type={item.type}>
        <div className="px-1">
          <p className="eyebrow">
            {PHASE_LABELS[item.phase]}
            {item.review && <span className="ml-1.5 normal-case tracking-normal text-muted">· a proverb from before</span>}
          </p>
          <h2 ref={promptRef} id={promptId} tabIndex={-1} className="mt-1.5 font-serif text-title-lg leading-tight text-forest outline-none text-balance md:text-display-sm">
            {item.prompt}
          </h2>
        </div>

        <ExerciseView item={item} answer={answer} onAnswer={setAnswer} result={result} promptId={promptId} />

        {!result && (
          // Pinned to the bottom of the screen while the exercise is taller than it, so Check
          // is always under the thumb (on a phone, a long question or a matching exercise
          // otherwise put it below the fold). The page colour reaches the screen's edges
          // behind it (a spread shadow, clipped top and bottom), and it clears the home bar.
          <div
            className="sticky bottom-0 z-20 flex flex-col-reverse items-stretch gap-3 border-t border-line bg-cream pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 [clip-path:inset(0_-100vmax_0_-100vmax)] shadow-[0_0_0_100vmax_var(--color-cream)] sm:flex-row sm:items-center sm:justify-between md:pt-5"
            data-lesson-actions
          >
            <p className="hidden text-caption text-faint sm:block" aria-hidden>
              {item.type === 'match' ? 'Press Enter on a card to choose it' : 'Number keys choose · Enter checks'}
            </p>
            <button type="button" className="btn-primary min-h-12 w-full sm:w-auto sm:min-w-40" disabled={!ready} onClick={check}>
              {checkLabel(item)}
            </button>
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {feedback && (
        <FeedbackSheet
          ref={sheetRef}
          feedback={feedback}
          continueLabel={progress.complete ? labels.finishItem : 'Continue'}
          onContinue={advance}
        />
      )}
    </section>
  );
}
