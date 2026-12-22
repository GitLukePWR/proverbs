import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  FAMILIARITIES,
  FAMILIARITY_LABELS,
  GOAL_TOPICS,
  LEARNING_GOAL_LABELS,
  LEARNING_GOALS,
  startingPoint,
  type Familiarity,
  type LearningGoal,
} from '../../domain/difficulty';
import type { Difficulty } from '../../domain/exercises';
import { defaultGoalFor } from '../../domain/habit';
import type { DailyGoal, DailyTime, TopicId } from '../../domain/types';
import { ActionBar } from '../ActionBar';
import { NameField } from '../NameField';
import { ChoiceCards, DailyGoalPicker, DailyTimePicker, FocusTopicPicker } from '../PracticeChoices';
import { PlacementCheck } from './PlacementCheck';

export interface OnboardingChoices {
  name: string | null;
  goal: LearningGoal | null;
  familiarity: Familiarity | null;
  focusTopics: TopicId[];
  dailyTime: DailyTime;
  dailyGoal: DailyGoal;
  /** From the placement check; null when it was skipped. */
  startingDifficulty: Difficulty | null;
}

type Stage = 'about' | 'focus' | 'day' | 'level';
const STAGES: readonly Stage[] = ['about', 'focus', 'day', 'level'];
const STEP_NAMES: Record<Stage, string> = { about: 'About you', focus: 'Focus', day: 'Your day', level: 'Your level' };

interface Props {
  /** Where the choices start (what is saved now, or the defaults). */
  initial: Omit<OnboardingChoices, 'startingDifficulty'>;
  /** Finished, or closed part-way: save what was chosen. */
  onFinish: (choices: OnboardingChoices) => void;
}

/**
 * Onboarding, after the welcome on Today: four short steps, all optional.
 *
 * 1. **About you**: what to call you, what brings you here, and how well you know Proverbs.
 * 2. **Focus**: up to three focus areas, suggested from the first answer.
 * 3. **Your day**: daily time and daily goal (the goal follows the time until chosen).
 * 4. **Your level**: an optional three-question placement, or skip.
 *
 * Progress shows as "Step n of 4" with a bar. Focus moves to each step's
 * heading. Closing part-way keeps whatever was chosen.
 */
export function Onboarding({ initial, onFinish }: Props) {
  const [stage, setStage] = useState<Stage>('about');
  const [name, setName] = useState<string | null>(initial.name);
  const [goal, setGoal] = useState<LearningGoal | null>(initial.goal);
  const [familiarity, setFamiliarity] = useState<Familiarity | null>(initial.familiarity);
  const [focusTopics, setFocusTopics] = useState<TopicId[]>(initial.focusTopics);
  // Focus areas follow the goal's suggestion until the learner picks their own.
  const [focusTouched, setFocusTouched] = useState(initial.focusTopics.length > 0);
  const [dailyTime, setDailyTime] = useState<DailyTime>(initial.dailyTime);
  const [chosenGoal, setChosenGoal] = useState<DailyGoal | null>(initial.dailyGoal === defaultGoalFor(initial.dailyTime) ? null : initial.dailyGoal);
  const dailyGoal = chosenGoal ?? defaultGoalFor(dailyTime);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownStage = useRef(stage);
  const titleId = useId();
  // While the placement questions are on screen, the player has its own close button.
  const [checking, setChecking] = useState(false);

  // Focus starts on the step's heading (the page's h1), and follows each new step.
  useEffect(() => {
    if (shownStage.current === stage) {
      headingRef.current?.focus();
      return;
    }
    shownStage.current = stage;
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, [stage]);

  const choices = (startingDifficulty: Difficulty | null = null): OnboardingChoices => ({ name, goal, familiarity, focusTopics, dailyTime, dailyGoal, startingDifficulty });
  const index = STAGES.indexOf(stage);
  const go = (next: Stage) => {
    if (next === 'focus' && !focusTouched && goal) setFocusTopics([...GOAL_TOPICS[goal]]);
    setStage(next);
  };
  const fallback = startingPoint({ familiarity, level: 1 });

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex-1">
          <p className="text-caption font-medium text-muted" aria-hidden>
            Step {index + 1} of {STAGES.length} · {STEP_NAMES[stage]}
          </p>
          <div
            role="progressbar"
            aria-label="Setting up Wize"
            aria-valuemin={1}
            aria-valuemax={STAGES.length}
            aria-valuenow={index + 1}
            aria-valuetext={`Step ${index + 1} of ${STAGES.length}: ${STEP_NAMES[stage]}`}
            className="mt-2 grid grid-cols-4 gap-1.5"
          >
            {STAGES.map((s, i) => (
              <span key={s} className={`h-1.5 rounded-full transition-colors duration-[var(--motion-slow)] ${i <= index ? 'bg-sage-deep' : 'bg-line'}`} />
            ))}
          </div>
        </div>
        {!checking && (
          <button type="button" onClick={() => onFinish(choices())} className="icon-btn -mr-2 shrink-0 text-muted hover:text-forest" aria-label="Close and start with today’s proverb">
            <X size={20} aria-hidden />
          </button>
        )}
      </div>

      <div key={stage} className="animate-step-in">
        {stage === 'about' && (
          <Step headingRef={headingRef} titleId={titleId} title="A little about you" intro="Three quick questions, all optional. They shape your focus and where lessons start; you can change any of them later.">
            <div className="space-y-6">
              <NameField value={name} onChange={setName} />
              <ChoiceCards
                legend="What brings you here?"
                value={goal}
                onChange={setGoal}
                columns={2}
                options={LEARNING_GOALS.map((g) => ({ value: g, ...LEARNING_GOAL_LABELS[g] }))}
              />
              <ChoiceCards
                legend="How well do you know Proverbs?"
                value={familiarity}
                onChange={setFamiliarity}
                columns={3}
                options={FAMILIARITIES.map((f) => ({ value: f, ...FAMILIARITY_LABELS[f] }))}
              />
            </div>
            <StageNav onNext={() => go('focus')} />
          </Step>
        )}

        {stage === 'focus' && (
          <Step
            headingRef={headingRef}
            titleId={titleId}
            title="What would you like wisdom for?"
            intro={
              goal && !focusTouched && GOAL_TOPICS[goal].length > 0
                ? 'We’ve suggested a few from your answer. Most days, your proverb will come from these areas; every proverb stays open in Explore.'
                : 'Most days, your proverb will come from these areas. Every proverb stays open to you in Explore.'
            }
          >
            <FocusTopicPicker
              value={focusTopics}
              onChange={(next) => {
                setFocusTouched(true);
                setFocusTopics(next);
              }}
              legend="Focus areas"
            />
            <StageNav onBack={() => setStage('about')} onNext={() => go('day')} />
          </Step>
        )}

        {stage === 'day' && (
          <Step headingRef={headingRef} titleId={titleId} title="Your daily rhythm" intro="How long a day takes shapes the reflection step. The goal fills the ring at the top of the page as you practise, never from speed.">
            <div className="space-y-6">
              <DailyTimePicker value={dailyTime} onChange={setDailyTime} legend="Daily time" />
              <DailyGoalPicker value={dailyGoal} onChange={setChosenGoal} legend="Daily goal" />
            </div>
            <StageNav onBack={() => setStage('focus')} onNext={() => go('level')} />
          </Step>
        )}

        {/* While the questions are on screen, the page keeps a title for screen readers. */}
        {checking && <h1 className="sr-only">Find your level</h1>}
        {stage === 'level' && (
          <PlacementCheck
            eyebrow="Optional"
            focusOnMount
            fallback={fallback}
            familiarity={familiarity}
            headingLevel={1}
            onBack={() => setStage('day')}
            onSkip={() => onFinish(choices())}
            skipLabel="Skip and begin"
            onDone={(level) => onFinish(choices(level))}
            finishLabel="Begin with today’s proverb"
            onCheckingChange={setChecking}
          />
        )}
      </div>
    </div>
  );
}

function Step({
  headingRef,
  titleId,
  title,
  intro,
  children,
}: {
  headingRef: RefObject<HTMLHeadingElement | null>;
  titleId: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={titleId} className="card px-5 py-6 md:px-8 md:py-7">
      <h1 ref={headingRef} id={titleId} tabIndex={-1} className="font-serif text-display-sm leading-tight text-forest outline-none text-balance md:text-display">
        {title}
      </h1>
      <p className="mb-5 mt-2 text-body-sm leading-relaxed text-muted text-pretty">{intro}</p>
      {children}
    </section>
  );
}

function StageNav({ onBack, onNext }: { onBack?: () => void; onNext: () => void }) {
  return (
    <ActionBar inlineClassName={`mt-6 flex items-center gap-3 border-t border-line pt-4 ${onBack ? 'justify-between' : 'justify-end'}`}>
      {onBack && (
        <button type="button" className="btn-quiet min-h-12 md:min-h-11" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden /> Back
        </button>
      )}
      <button
        type="button"
        className="btn-primary min-h-12 flex-1 md:min-h-11 md:flex-none"
        // Next stays in the same place, so a double tap must not skip the step after.
        onClick={(event) => event.detail < 2 && onNext()}
      >
        Next <ArrowRight size={16} aria-hidden />
      </button>
    </ActionBar>
  );
}
