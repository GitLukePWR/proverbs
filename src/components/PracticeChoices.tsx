import { Check } from 'lucide-react';
import { useId } from 'react';
import { TOPICS } from '../content/topics';
import { DAILY_GOAL_LABELS, DAILY_GOAL_XP, DAILY_GOALS } from '../domain/habit';
import { DAILY_TIME_LABELS, DAILY_TIMES, MAX_FOCUS_TOPICS, toggleFocusTopic } from '../domain/personalise';
import type { DailyGoal, DailyTime, TopicId } from '../domain/types';

/**
 * The personalisation choices, shared by the welcome and Settings so
 * they always look and behave the same.
 */

export function FocusTopicPicker({ value, onChange, legend, id }: { value: readonly TopicId[]; onChange: (next: TopicId[]) => void; legend: string; id?: string }) {
  const hintId = useId();
  const full = value.length >= MAX_FOCUS_TOPICS;
  return (
    <fieldset id={id} className="scroll-mt-24" aria-describedby={hintId}>
      <legend className="mb-1 text-body-sm font-medium text-ink">{legend}</legend>
      <p id={hintId} className="mb-3 text-caption text-muted" aria-live="polite">
        {value.length === 0
          ? `Choose up to ${MAX_FOCUS_TOPICS}, or none for an even mix.`
          : full
            ? `${value.length} of ${MAX_FOCUS_TOPICS} chosen. Remove one to pick another.`
            : `${value.length} of ${MAX_FOCUS_TOPICS} chosen.`}
      </p>
      <div className="flex flex-wrap gap-2">
        {TOPICS.map((t) => {
          const selected = value.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              className="chip gap-1.5 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
              aria-pressed={selected}
              // Stays focusable so keyboard and screen-reader users can still find it.
              aria-disabled={!selected && full ? true : undefined}
              onClick={() => {
                if (!selected && full) return;
                onChange(toggleFocusTopic(value, t.id));
              }}
            >
              {selected && <Check size={16} aria-hidden />}
              {t.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function DailyTimePicker({ value, onChange, legend }: { value: DailyTime; onChange: (next: DailyTime) => void; legend: string }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-3 text-body-sm font-medium text-ink">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {DAILY_TIMES.map((time) => {
          const info = DAILY_TIME_LABELS[time];
          const checked = value === time;
          return (
            <label
              key={time}
              className={`flex min-h-11 cursor-pointer flex-col rounded-xl border px-4 py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest ${
                checked ? 'border-forest bg-sage-wash/70' : 'border-line bg-paper hover:border-line-strong'
              }`}
            >
              <input type="radio" name={name} value={time} checked={checked} onChange={() => onChange(time)} className="sr-only scroll-mb-24" />
              <span className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink">{info.label}</span>
                {checked && <Check size={16} className="text-forest" aria-hidden />}
              </span>
              <span className="text-caption font-medium text-sage-deep">{info.minutes}</span>
              <span className="mt-1 text-caption leading-relaxed text-muted">{info.detail}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** The daily goal in XP: the ring in the header fills as you practise. */
export function DailyGoalPicker({ value, onChange, legend, id }: { value: DailyGoal; onChange: (next: DailyGoal) => void; legend: string; id?: string }) {
  const name = useId();
  return (
    <fieldset id={id} className="scroll-mt-24 focus-visible:rounded-lg focus-visible:outline-offset-8">
      <legend className="mb-3 text-body-sm font-medium text-ink">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {DAILY_GOALS.map((goal) => {
          const info = DAILY_GOAL_LABELS[goal];
          const checked = value === goal;
          return (
            <label
              key={goal}
              className={`flex min-h-11 cursor-pointer flex-col rounded-xl border px-4 py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest ${
                checked ? 'border-forest bg-sage-wash/70' : 'border-line bg-paper hover:border-line-strong'
              }`}
            >
              <input type="radio" name={name} value={goal} checked={checked} onChange={() => onChange(goal)} className="sr-only scroll-mb-24" />
              <span className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink">{info.label}</span>
                {checked && <Check size={16} className="text-forest" aria-hidden />}
              </span>
              <span className="text-caption font-medium text-sage-deep">{DAILY_GOAL_XP[goal]} XP a day</span>
              <span className="mt-1 text-caption leading-relaxed text-muted">{info.detail}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * A single choice shown as cards (radio buttons underneath): the pattern of
 * the daily time and goal, for any short list. `columns` lays the cards out
 * side by side from the small breakpoint; otherwise they stack.
 */
export function ChoiceCards<T extends string | number>({
  value,
  onChange,
  legend,
  options,
  columns = 1,
  describedBy,
  legendHidden = false,
  large = false,
}: {
  value: T | null;
  onChange: (next: T) => void;
  legend: string;
  options: readonly { value: T; label: string; detail: string; note?: string }[];
  columns?: 1 | 2 | 3;
  describedBy?: string;
  /** For screen readers only, where the page's own heading asks the question. */
  legendHidden?: boolean;
  /** Larger labels, where the label is a price. */
  large?: boolean;
}) {
  const name = useId();
  const grid = columns === 3 ? 'sm:grid-cols-3' : columns === 2 ? 'sm:grid-cols-2' : '';
  return (
    <fieldset aria-describedby={describedBy}>
      <legend className={legendHidden ? 'sr-only' : 'mb-3 text-body-sm font-medium text-ink'}>{legend}</legend>
      <div className={`grid gap-2 ${grid}`}>
        {options.map((option) => {
          const checked = value === option.value;
          return (
            <label
              key={String(option.value)}
              className={`flex min-h-11 cursor-pointer flex-col rounded-xl border px-4 py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest ${
                checked ? 'border-forest bg-sage-wash/70' : 'border-line bg-paper hover:border-line-strong'
              }`}
            >
              <input type="radio" name={name} value={String(option.value)} checked={checked} onChange={() => onChange(option.value)} className="sr-only scroll-mb-24" />
              <span className="flex items-center justify-between gap-2">
                <span className={large ? 'font-serif text-title font-medium leading-tight text-forest' : 'font-semibold text-ink'}>{option.label}</span>
                {checked && <Check size={16} className="shrink-0 text-forest" aria-hidden />}
              </span>
              {option.note && <span className="text-caption font-medium text-sage-deep">{option.note}</span>}
              <span className="mt-0.5 text-caption leading-relaxed text-muted">{option.detail}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
