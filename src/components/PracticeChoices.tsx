import { Check } from 'lucide-react';
import { useId } from 'react';
import { TOPICS } from '../content/topics';
import { DAILY_TIME_LABELS, DAILY_TIMES, MAX_FOCUS_TOPICS, toggleFocusTopic } from '../domain/personalise';
import type { DailyTime, TopicId } from '../domain/types';

/**
 * The two personalisation choices, shared by the welcome and Settings so
 * they always look and behave the same.
 */

export function FocusTopicPicker({ value, onChange, legend }: { value: readonly TopicId[]; onChange: (next: TopicId[]) => void; legend: string }) {
  const hintId = useId();
  const full = value.length >= MAX_FOCUS_TOPICS;
  return (
    <fieldset aria-describedby={hintId}>
      <legend className="mb-1 text-sm font-medium text-ink">{legend}</legend>
      <p id={hintId} className="mb-3 text-xs text-muted" aria-live="polite">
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
              {selected && <Check size={14} aria-hidden />}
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
      <legend className="mb-3 text-sm font-medium text-ink">{legend}</legend>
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
              <input type="radio" name={name} value={time} checked={checked} onChange={() => onChange(time)} className="sr-only" />
              <span className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink">{info.label}</span>
                {checked && <Check size={16} className="text-forest" aria-hidden />}
              </span>
              <span className="text-xs font-medium text-sage-deep">{info.minutes}</span>
              <span className="mt-1 text-xs leading-relaxed text-muted">{info.detail}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
