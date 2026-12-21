import { MASTERY_LABELS, type MasteryLevel } from '../domain/learning';

const STEPS = [1, 2, 3, 4, 5] as const;

interface Props {
  level: MasteryLevel;
  /** `sm` for lists and cards, `md` for a study page. */
  size?: 'sm' | 'md';
  /**
   * Show the level's name beside the steps (the default). Without it the
   * indicator is announced as one image with the same words.
   */
  showLabel?: boolean;
  className?: string;
}

/**
 * How well a proverb is known, from its learning-record box: five quiet
 * steps that fill as it settles, and the level's calm name (New, Learning,
 * Familiar, Growing, Strong, Mastered). Colour is never the only signal:
 * the name is always there, visibly or for screen readers. Used on study
 * cards and pages, in Explore and in Review; the path (S8) reuses it.
 */
export function MasteryIndicator({ level, size = 'sm', showLabel = true, className = '' }: Props) {
  const label = MASTERY_LABELS[level];
  const bar = size === 'md' ? 'h-3 w-1.5' : 'h-2.5 w-1';
  const steps = (
    <span aria-hidden className="flex items-end gap-[3px]">
      {STEPS.map((step) => (
        <span
          key={step}
          className={`${bar} rounded-full transition-colors duration-[var(--motion-slow)] ${step <= level ? 'bg-sage-deep' : 'bg-line-strong'}`}
        />
      ))}
    </span>
  );

  if (!showLabel) {
    return (
      <span role="img" aria-label={`Mastery: ${label}`} data-mastery={level} className={`inline-flex items-center ${className}`}>
        {steps}
      </span>
    );
  }

  return (
    <span data-mastery={level} className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 ${size === 'md' ? 'text-body-sm' : 'text-caption'} font-medium text-muted ${className}`}>
      {steps}
      <span>
        <span className="sr-only">Mastery: </span>
        {label}
      </span>
    </span>
  );
}
