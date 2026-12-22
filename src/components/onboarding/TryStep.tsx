import { useRef } from 'react';
import { getProverb } from '../../content/library';
import { situationFor, TASTE_PROVERB_ID } from '../../content/onboarding';
import { displayOptions } from '../../domain/scenarios';
import type { Proverb, ScenarioOptionId } from '../../domain/types';
import { usePreferences } from '../../hooks/useStores';
import { prefersReducedMotion } from '../../platform/scroll';
import { ChoiceCards } from '../PracticeChoices';
import type { StepProps } from './QuestionSteps';
import { StepActions, StepPage } from './SetupFrame';

const CLOSING = 'That’s how Wize works: a real moment, an old saying, and something to try.';

/**
 * A taste of Wize: one real situation from the first topic chosen, what
 * each response tends to lead to, and the proverb that speaks to it. It
 * counts for nothing: no XP, no streak, no journal entry, and the situation
 * stays unexplored in Explore.
 */
export function TryStep({ answers, onAnswer, onNext, headingRef }: StepProps) {
  const { translationId } = usePreferences();
  const revealRef = useRef<HTMLDivElement>(null);
  const scenario = situationFor(answers.where ?? []);
  const proverb = getProverb(scenario?.proverbId ?? TASTE_PROVERB_ID, translationId);

  if (!scenario) {
    return (
      <StepPage stage="try" title="Here’s one to start with" headingRef={headingRef}>
        {proverb && <ProverbQuote proverb={proverb} />}
        {proverb && <p className="mt-4 text-ui leading-relaxed text-ink text-pretty">{proverb.gist}</p>}
        <p className="mt-4 text-body-sm leading-relaxed text-muted text-pretty">That’s how Wize works: an old saying, in today’s words, and something to try.</p>
        <StepActions onNext={onNext} />
      </StepPage>
    );
  }

  const picked = answers.tried?.scenarioId === scenario.id ? answers.tried.option : null;
  const response = scenario.options.find((o) => o.id === picked);
  const pick = (option: ScenarioOptionId | 'proverb') => {
    onAnswer({ tried: { scenarioId: scenario.id, option } });
    if (picked !== null) return;
    // The first pick opens what follows: bring it into view, without a jump.
    requestAnimationFrame(() => revealRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' }));
  };

  return (
    <StepPage stage="try" title="Try one. There’s no score." headingRef={headingRef}>
      <div className="rounded-2xl bg-sage-wash/70 p-card">
        <h2 className="font-serif text-title-lg leading-tight text-forest">{scenario.title}</h2>
        <p className="mt-2 text-ui leading-relaxed text-ink text-pretty">{scenario.situation}</p>
      </div>
      <div className="mt-5">
        <ChoiceCards
          legend={scenario.question}
          value={picked}
          onChange={pick}
          options={[
            ...displayOptions(scenario).map((o) => ({ value: o.id as ScenarioOptionId | 'proverb', label: o.label, detail: o.detail })),
            { value: 'proverb' as const, label: 'Just show me the proverb', detail: 'No choice needed.' },
          ]}
        />
      </div>
      <div ref={revealRef} aria-live="polite" className="scroll-mt-6">
        {picked !== null && (
          <div className="animate-rise space-y-5 pt-6">
            {response && (
              <div>
                <h2 className="eyebrow">How this might play out</h2>
                <p className="mt-2 border-l-2 border-sage pl-4 text-ui leading-relaxed text-ink text-pretty">{response.feedback}</p>
              </div>
            )}
            {proverb && <ProverbQuote proverb={proverb} />}
            <p className="text-body-sm leading-relaxed text-muted text-pretty">{CLOSING}</p>
          </div>
        )}
      </div>
      <StepActions onNext={onNext} />
    </StepPage>
  );
}

function ProverbQuote({ proverb }: { proverb: Proverb }) {
  return (
    <figure className="card p-card">
      <blockquote className="scripture text-ink">{proverb.text}</blockquote>
      <figcaption className="mt-3 text-body-sm font-medium text-forest">{proverb.reference}</figcaption>
    </figure>
  );
}
