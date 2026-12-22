import { Check } from 'lucide-react';
import type { CSSProperties } from 'react';

const SPARKS = 10;

/**
 * The mark at the top of a finished day. When the day has just been
 * completed (`celebrate`) it settles in while a ring of light spreads once
 * and fades: the day's one celebration, over in under 900ms. On any later
 * look, and with reduced motion, the mark is simply there.
 */
export function DoneMark({ celebrate }: { celebrate: boolean }) {
  return (
    <div className="relative mx-auto flex h-20 w-20 items-center justify-center" data-celebrate={celebrate || undefined}>
      {celebrate &&
        Array.from({ length: SPARKS }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className={`animate-glow-out absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full motion-reduce:hidden ${i % 2 ? 'bg-sage' : 'bg-sage-deep'}`}
            style={{ '--angle': `${(360 / SPARKS) * i}deg`, '--reach': i % 2 ? '46px' : '58px' } as CSSProperties}
          />
        ))}
      <span className={`flex h-16 w-16 items-center justify-center rounded-full bg-sage-deep text-cream ${celebrate ? 'animate-badge-in' : ''}`}>
        <Check size={32} strokeWidth={2.5} aria-hidden />
      </span>
    </div>
  );
}
