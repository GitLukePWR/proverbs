import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useId, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { STEP_NAMES, type OnboardingStage, type OnboardingStep } from '../../domain/onboarding';
import { ActionBar } from '../ActionBar';

/** Run `action`, unless this is the second tap of a double tap: the button a step leaves is where the next step's appears. */
export const once = (action: () => void) => (event: MouseEvent) => {
  if (event.detail < 2) action();
};

/** The top row on every step: Back, where you are, and the way out. */
export function SetupBar({ stage, steps, onBack, onSkip, returning }: { stage: OnboardingStep; steps: readonly OnboardingStep[]; onBack: () => void; onSkip: () => void; returning: boolean }) {
  const at = steps.indexOf(stage) + 1;
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <button type="button" onClick={onBack} className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full pl-2 pr-3.5 text-body-sm font-medium text-forest transition-colors duration-200 ease-calm hover:bg-sage-wash">
          <ArrowLeft size={20} strokeWidth={1.9} aria-hidden /> Back
        </button>
        <p className="text-caption font-medium text-muted" aria-hidden>
          Step {at} of {steps.length}
        </p>
        <button type="button" onClick={once(onSkip)} className="-mr-3 inline-flex min-h-11 items-center rounded-full px-3 text-body-sm font-medium text-muted transition-colors duration-200 ease-calm hover:bg-sage-wash hover:text-forest">
          {/* Leaving keeps what was answered. For someone changing their settings, the button says so. */}
          {returning ? 'Save and close' : 'Skip setup'}
        </button>
      </div>
      <div
        role="progressbar"
        aria-label="Setting up Wize"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={at}
        aria-valuetext={`Step ${at} of ${steps.length}: ${STEP_NAMES[stage]}`}
        className="mt-2 flex gap-1.5"
      >
        {steps.map((s, i) => (
          <span key={s} className={`h-1.5 flex-1 rounded-full transition-colors duration-[var(--motion-slow)] ${i < at ? 'bg-sage-deep' : 'bg-line'}`} />
        ))}
      </div>
    </div>
  );
}

/** One step: its question as the page's heading, a line about it, and what goes under it. */
export function StepPage({
  stage,
  title,
  intro,
  headingRef,
  children,
}: {
  stage: OnboardingStage;
  title: string;
  intro?: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} data-onboarding-step={stage}>
      <h1 ref={headingRef} id={titleId} tabIndex={-1} className="font-serif text-display leading-tight tracking-[-0.015em] text-forest outline-none text-balance md:text-display-lg">
        {title}
      </h1>
      {intro && <p className="mt-2 text-ui leading-relaxed text-muted text-pretty">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** The step's main button, in the same place on every step (pinned to the bottom edge on a phone). */
export function StepActions({ label = 'Next', onNext, children }: { label?: string; onNext: () => void; children?: ReactNode }) {
  return (
    <ActionBar inlineClassName="mt-8 flex flex-wrap items-center gap-3">
      <button type="button" className="btn-primary min-h-12 flex-1 md:min-w-44 md:flex-none" onClick={once(onNext)}>
        {label} <ArrowRight size={16} aria-hidden />
      </button>
      {children}
    </ActionBar>
  );
}
