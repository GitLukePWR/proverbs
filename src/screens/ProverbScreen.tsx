import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import type { JournalPrefill } from '../components/ReflectionJournal';
import { RelatedProverbs } from '../components/RelatedProverbs';
import { WisdomInAction } from '../components/WisdomInAction';
import { getScenario, scenariosForProverb } from '../content/scenarioLibrary';
import { journalStarter } from '../domain/scenarios';
import { scrollToElement } from '../platform/scroll';
import { getProverb } from '../content/library';
import { BackLink } from '../components/BackLink';
import { EmptyState } from '../components/EmptyState';
import { ProverbStudyView } from '../components/ProverbStudyView';
import { useJournalEntries, useLearning, usePreferences } from '../hooks/useStores';
import { MasteryIndicator } from '../components/MasteryIndicator';
import { isDue } from '../domain/learning';
import { masteryOf } from '../domain/review';
import { useReview } from '../hooks/useReview';
import { useToday } from '../hooks/useToday';
import { SearchX } from 'lucide-react';
import { JourneyStepNav, JourneyStepBar } from '../components/JourneyStep';
import { getJourney } from '../content/journeys';
import { stepPosition } from '../domain/journeys';

export function ProverbScreen() {
  const { id = '' } = useParams();
  const prefs = usePreferences();
  const today = useToday();
  const entries = useJournalEntries();
  const learning = useLearning();
  // At today's free limit a due proverb waits for tomorrow, so it isn't offered for review now.
  const reviewAtLimit = useReview().status.kind === 'limit';
  const navigate = useNavigate();
  const location = useLocation();
  const [search] = useSearchParams();
  const [prefill, setPrefill] = useState<(JournalPrefill & { editorKey: string }) | null>(null);
  const editorKey = `explore-${id}-${today}`;
  const proverb = getProverb(id, prefs.translationId);

  // A specific scenario can be requested (?scenario=…); otherwise show the first linked one.
  const requestedScenario = getScenario(search.get('scenario') ?? '');
  const scenario =
    requestedScenario && requestedScenario.proverbId === id ? requestedScenario : scenariosForProverb(id)[0];
  // Opened as a journey step (?journey=…): show where it sits and what comes next.
  const journey = getJourney(search.get('journey') ?? '');
  const position = journey ? stepPosition(journey, id) : null;
  const reflectOn = (location.state as { reflectOnScenario?: string } | null)?.reflectOnScenario;

  // Arriving from Today's "Reflect in your journal" for a scenario linked to this
  // proverb: start the reflection once per arrival (adjusted during render, so
  // the journal opens with it), then clear the request from history below.
  const arrivingFrom = reflectOn ? getScenario(reflectOn) : undefined;
  const reflectArrival = arrivingFrom && arrivingFrom.proverbId === id ? arrivingFrom : undefined;
  const [handledArrival, setHandledArrival] = useState<string | null>(null);
  if (reflectArrival && handledArrival !== location.key) {
    setHandledArrival(location.key);
    setPrefill((prev) => ({ key: 'reflect', text: journalStarter(reflectArrival), nonce: (prev?.nonce ?? 0) + 1, editorKey }));
  }

  const { pathname, search: query } = location;
  useEffect(() => {
    if (reflectArrival) navigate({ pathname, search: query }, { replace: true, state: null, preventScrollReset: true });
  }, [reflectArrival, navigate, pathname, query]);

  // A requested scenario (?scenario=…) is scrolled into view on arrival.
  useEffect(() => {
    if (requestedScenario && !reflectOn) requestAnimationFrame(() => scrollToElement(`wisdom-${requestedScenario.id}`));
  }, [requestedScenario, reflectOn]);

  if (!proverb) {
    return (
      <EmptyState icon={<SearchX size={24} />} title="Proverb not found" headingLevel={1} action={<Link to="/explore" className="btn-primary">Explore Proverbs</Link>}>
        This study may have been moved. Try browsing or searching instead.
      </EmptyState>
    );
  }

  const mastery = learning.mastery[proverb.id];

  // Journaling from Explore: one entry per proverb per day you write.
  const entry = entries.find((e) => e.proverbId === proverb.id && e.dailyDate === null && e.writtenOn === today);

  return (
    <ProverbStudyView
      proverb={proverb}
      entry={entry}
      dailyDate={null}
      editorKey={editorKey}
      label="Study"
      prefill={prefill?.editorKey === editorKey ? prefill : null}
      activity={
        scenario && (
          <WisdomInAction
            key={scenario.id}
            scenario={scenario}
            proverb={proverb}
            context="study"
            onRevisitProverb={() => scrollToElement(`proverb-${proverb.id}`, { focus: true })}
            onReflect={() => setPrefill((prev) => ({ key: 'reflect', text: journalStarter(scenario), nonce: (prev?.nonce ?? 0) + 1, editorKey }))}
          />
        )
      }
      intro={
        <>
          <BackLink fallback={journey && position ? `/journey/${journey.id}` : '/explore'} />
          {journey && position && <JourneyStepBar journey={journey} step={position.step} />}
        </>
      }
      footer={journey && position && <JourneyStepNav journey={journey} step={position.step} />}
      aside={<RelatedProverbs proverbId={proverb.id} translationId={prefs.translationId} />}
      cardHeading="h1"
      cardMeta={
        <span className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-4">
          <MasteryIndicator level={masteryOf(learning.mastery, proverb.id)} size="md" />
          {mastery &&
            isDue(mastery, today) &&
            (reviewAtLimit ? (
              <span className="text-body-sm font-medium text-muted">Back tomorrow</span>
            ) : (
              <Link to="/review" className="inline-flex min-h-11 items-center text-body-sm font-medium text-sage-deep underline-offset-2 hover:underline">
                Due for review
              </Link>
            ))}
        </span>
      }
    />
  );
}
