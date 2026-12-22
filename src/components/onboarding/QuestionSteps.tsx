import { ArrowRight, Check } from 'lucide-react';
import { useId, type RefObject } from 'react';
import { TOPICS } from '../../content/topics';
import { FAMILIARITIES, FAMILIARITY_LABELS, LEARNING_GOALS, LEARNING_GOAL_LABELS } from '../../domain/difficulty';
import { orderTopics, type KnowAnswer, type OnboardingAnswers, type TimeAnswer, type WhenAnswer, type WhyAnswer } from '../../domain/onboarding';
import { MAX_FOCUS_TOPICS, toggleFocusTopic } from '../../domain/personalise';
import { formatReminderTime, type ReminderTime } from '../../domain/reminders';
import { NameField } from '../NameField';
import { ChoiceCards } from '../PracticeChoices';
import { once, StepActions, StepPage } from './SetupFrame';

export interface StepProps {
  answers: OnboardingAnswers;
  onAnswer: (patch: OnboardingAnswers) => void;
  onNext: () => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

const WHY: readonly { value: WhyAnswer; label: string; detail: string }[] = [
  ...LEARNING_GOALS.map((g) => ({ value: g, ...LEARNING_GOAL_LABELS[g] })),
  { value: 'looking', label: 'Just looking around', detail: 'No particular reason. That’s fine.' },
];

export function WhyStep({ answers, onAnswer, onNext, headingRef }: StepProps) {
  return (
    <StepPage stage="why" title="What brings you here?" headingRef={headingRef}>
      <ChoiceCards legend="What brings you here?" legendHidden value={answers.why ?? null} onChange={(why) => onAnswer({ why })} options={WHY} />
      <StepActions onNext={onNext} />
    </StepPage>
  );
}

export function WhereStep({ answers, onAnswer, onNext, headingRef }: StepProps) {
  const chosen = answers.where ?? [];
  const everything = answers.where?.length === 0;
  const full = chosen.length >= MAX_FOCUS_TOPICS;
  const hintId = useId();
  return (
    <StepPage stage="where" title="Where would some wisdom help most right now?" intro={`Choose up to ${MAX_FOCUS_TOPICS === 3 ? 'three' : MAX_FOCUS_TOPICS}. Most of your daily proverbs will come from here.`} headingRef={headingRef}>
      <fieldset aria-describedby={hintId}>
        <legend className="sr-only">Topics</legend>
        <div className="flex flex-wrap gap-2">
          {orderTopics(TOPICS, answers.why).map((t) => {
            const selected = chosen.includes(t.id);
            const blocked = !selected && full;
            return (
              <button
                key={t.id}
                type="button"
                className="chip gap-1.5 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
                aria-pressed={selected}
                // Stays focusable, so keyboard and screen-reader users can still find it.
                aria-disabled={blocked || undefined}
                onClick={() => {
                  if (blocked) return;
                  const where = toggleFocusTopic(chosen, t.id);
                  // The last one taken away leaves the question unanswered, not "a bit of everything".
                  onAnswer({ where: where.length > 0 ? where : undefined });
                }}
              >
                {selected && <Check size={16} aria-hidden />}
                {t.label}
              </button>
            );
          })}
        </div>
        <p id={hintId} aria-live="polite" className="mt-3 min-h-5 text-caption text-muted">
          {chosen.length === 0 ? '' : full ? `${chosen.length} of ${MAX_FOCUS_TOPICS} chosen. Remove one to pick another.` : `${chosen.length} of ${MAX_FOCUS_TOPICS} chosen.`}
        </p>
        <button
          type="button"
          aria-pressed={everything}
          onClick={() => onAnswer({ where: everything ? undefined : [] })}
          className={`mt-3 flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left transition-colors duration-200 ease-calm ${
            everything ? 'border-forest bg-sage-wash/70' : 'border-line bg-paper hover:border-line-strong'
          }`}
        >
          <span>
            <span className="block font-semibold text-ink">A bit of everything</span>
            <span className="mt-0.5 block text-caption leading-relaxed text-muted">An even mix from across the book.</span>
          </span>
          {everything && <Check size={16} className="shrink-0 text-forest" aria-hidden />}
        </button>
      </fieldset>
      <StepActions onNext={onNext} />
    </StepPage>
  );
}

const KNOW: readonly { value: KnowAnswer; label: string; detail: string }[] = [
  ...FAMILIARITIES.map((f) => ({ value: f, ...FAMILIARITY_LABELS[f] })),
  { value: 'unsure', label: 'Not sure', detail: 'Start in the middle and adjust from there.' },
];

export function KnowStep({ answers, onAnswer, onNext, headingRef, onCheckLevel }: StepProps & { onCheckLevel: () => void }) {
  return (
    <StepPage stage="know" title="How well do you know the Book of Proverbs?" intro="This sets how your lessons start. They adjust as you go." headingRef={headingRef}>
      <ChoiceCards legend="How well do you know the Book of Proverbs?" legendHidden value={answers.know ?? null} onChange={(know) => onAnswer({ know })} options={KNOW} />
      <div aria-live="polite">
        {answers.know === 'well' && (
          <button type="button" onClick={once(onCheckLevel)} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-body-sm font-medium text-forest underline-offset-2 hover:underline">
            {answers.level === undefined ? 'Check my level (3 questions)' : 'Check my level again (3 questions)'} <ArrowRight size={16} aria-hidden />
          </button>
        )}
      </div>
      <StepActions onNext={onNext} />
    </StepPage>
  );
}

const TIME: readonly { value: TimeAnswer; label: string; detail: string }[] = [
  { value: 'quick', label: 'About 2 minutes', detail: 'Read, practise, one question.' },
  { value: 'standard', label: 'About 5 minutes', detail: 'Room to think it through.' },
  { value: 'deep', label: '10 minutes or more', detail: 'Go further, with background and the whole chapter.' },
  { value: 'varies', label: 'It varies', detail: 'Start with about 5. Change it any time.' },
];

export function TimeStep({ answers, onAnswer, onNext, headingRef }: StepProps) {
  return (
    <StepPage stage="time" title="How long feels right for most days?" headingRef={headingRef}>
      <ChoiceCards legend="How long feels right for most days?" legendHidden value={answers.time ?? null} onChange={(time) => onAnswer({ time })} options={TIME} />
      <StepActions onNext={onNext} />
    </StepPage>
  );
}

const WHEN: readonly { value: WhenAnswer; label: string; detail: string }[] = [
  { value: 'morning', label: 'First thing', detail: 'Before the day starts.' },
  { value: 'midday', label: 'Middle of the day', detail: 'A pause between things.' },
  { value: 'evening', label: 'Evening', detail: 'Once things slow down.' },
  { value: 'any', label: 'No set time', detail: 'Whenever it suits.' },
];

export function WhenStep({ answers, onAnswer, onNext, headingRef, reminderAt }: StepProps & { reminderAt: ReminderTime | null }) {
  return (
    <StepPage stage="when" title="When does your day have a little room?" headingRef={headingRef}>
      <ChoiceCards legend="When does your day have a little room?" legendHidden value={answers.when ?? null} onChange={(when) => onAnswer({ when })} options={WHEN} />
      {reminderAt && <p className="mt-3 text-body-sm leading-relaxed text-muted">Your reminder stays at {formatReminderTime(reminderAt)}. You can change it in Settings.</p>}
      <StepActions onNext={onNext} />
    </StepPage>
  );
}

export function NameStep({ answers, onAnswer, onNext, headingRef }: StepProps) {
  return (
    <StepPage stage="name" title="What should we call you?" intro="It’s only used to greet you here. Leave it blank if you’d rather." headingRef={headingRef}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onNext();
        }}
      >
        <NameField label="First name" value={answers.name ?? null} onChange={(name) => onAnswer({ name })} />
      </form>
      <StepActions onNext={onNext} />
    </StepPage>
  );
}
