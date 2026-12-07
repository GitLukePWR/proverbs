import { ArrowLeft, ArrowRight, BookOpen, PenLine, ShieldCheck, Signpost, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { defaultGoalFor } from '../domain/habit';
import { DEFAULT_DAILY_TIME } from '../domain/personalise';
import type { DailyGoal, DailyTime, TopicId } from '../domain/types';
import { DailyGoalPicker, DailyTimePicker, FocusTopicPicker } from './PracticeChoices';

export interface WelcomeChoices {
  focusTopics: TopicId[];
  dailyTime: DailyTime;
  dailyGoal: DailyGoal;
}

type Stage = 'intro' | 'focus' | 'time' | 'goal';

const STAGE_NUMBER: Record<Exclude<Stage, 'intro'>, number> = { focus: 1, time: 2, goal: 3 };
const HEADINGS: Record<Stage, string> = {
  intro: 'One proverb a day, put into practice',
  focus: 'What would you like wisdom for?',
  time: 'How long would you like each day to take?',
  goal: 'Set a daily goal',
};

/**
 * First-run welcome on Today: what the daily ritual is, where reflections
 * live, then three optional choices (focus areas, daily time and daily goal). Inline above
 * the day's reading, so it never blocks the proverb. Finishing, skipping or ×
 * closes it for good; every choice stays editable in Settings.
 */
export function WelcomePanel({ onDismiss, onFinish }: { onDismiss: () => void; onFinish: (choices: WelcomeChoices) => void }) {
  const titleId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [stage, setStage] = useState<Stage>('intro');
  const [focusTopics, setFocusTopics] = useState<TopicId[]>([]);
  const [dailyTime, setDailyTime] = useState<DailyTime>(DEFAULT_DAILY_TIME);
  // Follows the daily time until the user picks a goal themselves.
  const [chosenGoal, setChosenGoal] = useState<DailyGoal | null>(null);
  const dailyGoal = chosenGoal ?? defaultGoalFor(dailyTime);
  const shownStage = useRef(stage);

  // Moving between stages swaps the buttons out, so take focus to the new heading.
  useEffect(() => {
    if (shownStage.current === stage) return;
    shownStage.current = stage;
    headingRef.current?.focus();
  }, [stage]);

  // Closing part-way still keeps whatever has been chosen so far.
  const close = () => (stage === 'intro' ? onDismiss() : onFinish({ focusTopics, dailyTime, dailyGoal }));
  const heading = HEADINGS[stage];

  return (
    <section aria-labelledby={titleId} className="card relative mt-6 px-5 py-5 md:mt-8 md:px-7 md:py-6">
      <button type="button" onClick={close} className="icon-btn absolute right-2 top-2 md:right-3 md:top-3" aria-label="Close welcome">
        <X size={20} aria-hidden />
      </button>
      <p className="eyebrow pr-12">{stage === 'intro' ? 'Welcome to Wize' : `Your daily practice · ${STAGE_NUMBER[stage]} of 3`}</p>
      <h2 ref={headingRef} tabIndex={-1} id={titleId} className="mt-1 pr-10 font-serif text-[1.45rem] leading-snug text-forest outline-none md:text-2xl">
        {heading}
      </h2>

      {stage === 'intro' && (
        <>
          <ol className="mt-4 space-y-3">
            <Step icon={<BookOpen size={17} aria-hidden />} title="Read">
              A short passage from Proverbs, then what it means in today’s words.
            </Step>
            <Step icon={<Signpost size={17} aria-hidden />} title="Practise">
              One thing to practise, or a real-life choice in Wisdom in Action.
            </Step>
            <Step icon={<PenLine size={17} aria-hidden />} title="Reflect">
              A question or three. A line or two is plenty; it saves as you type.
            </Step>
          </ol>

          <div className="mt-4 flex gap-3 rounded-xl bg-sage-wash/60 px-4 py-3 text-sm leading-relaxed text-ink">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
            <p>Your reflections stay in this browser, on this device. No account, no tracking. A backup from Settings keeps them safe if this browser’s data is cleared.</p>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={() => setStage('focus')} className="btn-primary">
              Make it yours <ArrowRight size={16} aria-hidden />
            </button>
            <button type="button" onClick={onDismiss} className="btn-quiet">
              Skip, start with today’s proverb
            </button>
          </div>
          <p className="mt-3 text-xs text-muted">
            Three quick choices, all optional. <Link to="/settings" className="underline hover:text-forest">Backup settings</Link>
          </p>
        </>
      )}

      {stage === 'focus' && (
        <div className="mt-4">
          <p className="mb-4 text-[0.95rem] leading-relaxed text-muted">Most days, your proverb will come from these areas. Every proverb stays open to you in Explore.</p>
          <FocusTopicPicker value={focusTopics} onChange={setFocusTopics} legend="Focus areas" />
          <StageNav onBack={() => setStage('intro')} onNext={() => setStage('time')} nextLabel="Next" />
        </div>
      )}

      {stage === 'time' && (
        <div className="mt-4">
          <p className="mb-4 text-[0.95rem] leading-relaxed text-muted">This shapes the reflection step. You can always write more, or less.</p>
          <DailyTimePicker value={dailyTime} onChange={setDailyTime} legend="Daily time" />
          <StageNav onBack={() => setStage('focus')} onNext={() => setStage('goal')} nextLabel="Next" />
        </div>
      )}

      {stage === 'goal' && (
        <div className="mt-4">
          <p className="mb-4 text-[0.95rem] leading-relaxed text-muted">
            XP comes from practice, never from speed: reflecting, answering exercises and working through Wisdom in Action. The ring at the top of the page fills as you go.
          </p>
          <DailyGoalPicker value={dailyGoal} onChange={setChosenGoal} legend="Daily goal" />
          <StageNav onBack={() => setStage('time')} onNext={() => onFinish({ focusTopics, dailyTime, dailyGoal })} nextLabel="Start with today’s proverb" />
        </div>
      )}
    </section>
  );
}

function StageNav({ onBack, onNext, nextLabel }: { onBack: () => void; onNext: () => void; nextLabel: string }) {
  return (
    <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
      <button type="button" className="btn-quiet" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden /> Back
      </button>
      <button type="button" className="btn-primary" onClick={onNext}>
        {nextLabel} <ArrowRight size={16} aria-hidden />
      </button>
    </div>
  );
}

function Step({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-wash text-forest">{icon}</span>
      <p className="text-[0.95rem] leading-relaxed text-muted">
        <span className="font-semibold text-ink">{title}.</span> {children}
      </p>
    </li>
  );
}
