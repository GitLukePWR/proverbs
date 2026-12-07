import { ArrowRight, ChevronDown, CircleCheck, Lightbulb, Signpost } from 'lucide-react';
import { forwardRef, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Feedback } from '../../domain/lessonRun';

interface Props {
  feedback: Feedback;
  continueLabel: string;
  onContinue: () => void;
}

const TONE = {
  right: { panel: 'bg-sage-wash border-sage-deep/30', icon: CircleCheck, iconClass: 'text-sage-deep' },
  'not-quite': { panel: 'bg-paper border-line-strong', icon: Lightbulb, iconClass: 'text-forest-soft' },
  reflect: { panel: 'bg-paper border-line-strong', icon: Signpost, iconClass: 'text-sage-deep' },
} as const;

/**
 * The answer's feedback, sliding up from the bottom edge: whether it landed
 * (or, for a scenario, how it might play out), the answer after a miss, why,
 * and Continue. It takes focus when it opens so keyboard and screen-reader
 * users land on it; Enter continues from anywhere in the lesson.
 */
export const FeedbackSheet = forwardRef<HTMLDivElement, Props>(function FeedbackSheet({ feedback, continueLabel, onContinue }, ref) {
  const titleId = useId();
  // On a phone the "wiser way through" starts folded, so the sheet leaves the question and your choice in view.
  const [asideOpen] = useState(() => typeof window === 'undefined' || window.matchMedia('(min-width: 768px)').matches);
  const tone = TONE[feedback.tone];
  const Icon = tone.icon;
  // In <body>, so no animated ancestor (whose transform would trap a fixed element) can hold it.
  return createPortal(
    <div
      ref={ref}
      role="region"
      aria-labelledby={titleId}
      tabIndex={-1}
      data-tone={feedback.tone}
      className={`animate-sheet-up fixed inset-x-0 bottom-0 z-40 max-h-[60dvh] md:max-h-[min(80dvh,40rem)] overflow-y-auto rounded-t-3xl border-t shadow-[0_-12px_40px_-18px_rgb(0_0_0/0.35)] outline-none ${tone.panel}`}
    >
      <div className="mx-auto max-w-[44rem] px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-5 md:px-8 md:pb-7 md:pt-6">
        <div className="flex items-center gap-2.5">
          <Icon size={24} className={`shrink-0 ${tone.iconClass} ${feedback.tone === 'right' ? 'animate-pop' : ''}`} aria-hidden />
          <h2 id={titleId} className="font-serif text-[1.45rem] leading-tight text-forest">
            {feedback.title}
          </h2>
        </div>

        {feedback.answer && (
          <div className="mt-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">{feedback.answer.label}</p>
            <ul className="mt-1.5 space-y-2">
              {feedback.answer.lines.map((line) => {
                const [, reference, text] = /^(Proverbs \d+:[\d–-]+): (.*)$/s.exec(line) ?? [];
                return (
                  <li key={line} className="text-[1.02rem] font-medium leading-snug text-ink text-pretty">
                    {reference ? (
                      <>
                        <span className="block text-xs font-medium text-sage-deep">{reference}</span>
                        {text}
                      </>
                    ) : (
                      line
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {feedback.body.length > 0 && (
          <div className="mt-3 space-y-2">
            {feedback.body.map((line) => (
              <p key={line} className="text-[0.98rem] leading-relaxed text-ink/85 text-pretty">
                {line}
              </p>
            ))}
          </div>
        )}

        {feedback.aside && (
          <details className="group mt-4 rounded-2xl bg-panel text-panel-ink" open={asideOpen || undefined}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-5 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-panel-accent [&::-webkit-details-marker]:hidden">
              {feedback.aside.label}
              <ChevronDown size={16} className="shrink-0 transition-transform duration-[var(--motion-base)] group-open:rotate-180" aria-hidden />
            </summary>
            <p className="px-5 pb-4 text-[0.98rem] leading-relaxed text-panel-ink/95 text-pretty">{feedback.aside.text}</p>
          </details>
        )}

        <div className="mt-5 flex justify-end">
          <button type="button" className="btn-primary w-full min-h-12 sm:w-auto sm:min-w-40" onClick={onContinue}>
            {continueLabel} <ArrowRight size={16} aria-hidden />
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
});
