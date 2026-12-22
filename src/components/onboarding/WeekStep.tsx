import type { ReactNode } from 'react';
import { journeyFor } from '../../content/onboarding';
import { topicInSentence } from '../../content/topics';
import { joinAnd, rhythmLine, weekLine } from '../../domain/onboarding';
import type { Proverb } from '../../domain/types';
import type { StepProps } from './QuestionSteps';
import { once, StepActions, StepPage } from './SetupFrame';

/** The first week, from what is really in Wize: today's own proverb, the topics chosen and a journey that fits. */
export function WeekStep({ answers, onNext, headingRef, today, onChange }: Pick<StepProps, 'answers' | 'onNext' | 'headingRef'> & { today: Proverb; onChange: () => void }) {
  const topics = answers.where ?? [];
  const journey = journeyFor(topics);
  const names = topics.map(topicInSentence);
  return (
    <StepPage stage="week" title="Your first week in Wize" intro={weekLine(answers)} headingRef={headingRef}>
      <dl className="card divide-y divide-line">
        <Row term="Today">
          <span className="block font-serif text-title-sm leading-relaxed text-ink">{today.text}</span>
          <span className="mt-1 block text-body-sm font-medium text-forest">{today.reference}</span>
        </Row>
        <Row term="Most days">
          <span className="block text-ink">{names.length > 0 ? `Proverbs on ${joinAnd(names)}` : 'A mix from across the book'}</span>
          <span className="mt-0.5 block text-body-sm text-muted">{rhythmLine(answers)}</span>
        </Row>
        <Row term="When you want more">
          <span className="block text-ink">
            “{journey.title}”: a journey about {topicInSentence(journey.topic)}
          </span>
          <span className="mt-0.5 block text-body-sm text-muted">{journey.steps.length} proverbs, one at a time. Find it in Explore.</span>
        </Row>
      </dl>
      <StepActions label="Looks good" onNext={onNext}>
        <button type="button" className="btn-quiet min-h-12" onClick={once(onChange)}>
          Change something
        </button>
      </StepActions>
    </StepPage>
  );
}

function Row({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="px-card py-4">
      <dt className="text-caption font-semibold text-sage-deep">{term}</dt>
      <dd className="mt-1 text-ui leading-relaxed">{children}</dd>
    </div>
  );
}
