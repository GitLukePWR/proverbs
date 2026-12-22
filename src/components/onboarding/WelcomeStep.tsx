import type { RefObject } from 'react';
import { services } from '../../app/services';
import { ActionBar } from '../ActionBar';
import { Wordmark } from '../Wordmark';
import { once, StepPage } from './SetupFrame';

/** Before the questions: what Wize is, what the questions are for, and the way past them. */
export function WelcomeStep({ onNext, onSkip, returning, headingRef }: { onNext: () => void; onSkip: () => void; returning: boolean; headingRef: RefObject<HTMLHeadingElement | null> }) {
  return (
    <div className="md:pt-10">
      <Wordmark plain />
      <div className="mt-12 md:mt-16">
        <StepPage
          stage="welcome"
          title="A little wisdom for the day you’re having"
          intro="One proverb a day, and one small way to live it. A few quick questions will help it fit you."
          headingRef={headingRef}
        >
          <p className="text-body-sm leading-relaxed text-muted text-pretty" data-setup-privacy>
            {services.storageIsPersistent
              ? 'No account needed. Your answers stay on this device.'
              : 'No account needed. This browser is blocking storage, so your answers last only while this tab is open.'}
          </p>
          <ActionBar inlineClassName="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" className="btn-primary min-h-12 w-full text-ui md:w-auto md:min-w-44" onClick={once(onNext)}>
              Get started
            </button>
            <button type="button" className="btn min-h-12 w-full text-muted hover:text-forest md:w-auto" onClick={once(onSkip)}>
              {returning ? 'Not now' : 'Skip setup'}
            </button>
          </ActionBar>
        </StepPage>
      </div>
    </div>
  );
}
