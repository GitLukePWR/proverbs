import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * A ring that fills with today's progress toward the daily goal. Decorative
 * on its own (aria-hidden): whatever contains it gives the text alternative,
 * or pass `label` to expose it as a progress bar.
 *
 * The fill eases in over 500 ms; with reduced motion it changes at once (the
 * global reduced-motion rule shortens every transition).
 */
export function GoalRing({
  fraction,
  met,
  size = 28,
  stroke = 3,
  label,
  valueText,
  value,
  max,
  className = '',
  children,
}: {
  fraction: number;
  met: boolean;
  size?: number;
  stroke?: number;
  /** When given, the ring is a labelled progress bar for assistive technology. */
  label?: string;
  valueText?: string;
  value?: number;
  max?: number;
  className?: string;
  /** Shown in the middle (the profile's avatar). Replaces the tick, so the full ring alone says the goal is met. */
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(1, Math.max(0, Number.isFinite(fraction) ? fraction : 0));
  const a11y = label
    ? { role: 'progressbar' as const, 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max ?? 100, 'aria-valuenow': value ?? Math.round(clamped * 100), 'aria-valuetext': valueText }
    : { 'aria-hidden': true as const };
  return (
    <span {...a11y} className={`relative inline-flex shrink-0 items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden focusable="false">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-line-strong" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
          className={`transition-[stroke-dashoffset,stroke] duration-500 ease-calm ${met ? 'stroke-forest' : 'stroke-sage-deep'} ${clamped === 0 ? 'opacity-0' : ''}`}
          data-testid="goal-ring-fill"
        />
      </svg>
      {children ?? (met && <Check size={Math.round(size * 0.5)} strokeWidth={2.5} className="absolute text-forest" aria-hidden />)}
    </span>
  );
}
