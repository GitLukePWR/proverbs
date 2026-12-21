import { ChevronDown, Footprints, Lightbulb, Scale } from 'lucide-react';
import { Link } from 'react-router';
import { topicLabel } from '../content/topics';
import type { Proverb } from '../domain/types';

/** `openBackground` starts the Background expanded (Deep days). */
export function MeaningSection({ proverb, openBackground = false }: { proverb: Proverb; openBackground?: boolean }) {
  return (
    <section aria-labelledby={`meaning-${proverb.id}`} className="px-1">
      <div className="flex items-center gap-2">
        <Lightbulb size={16} className="text-sage-deep" aria-hidden />
        <h2 id={`meaning-${proverb.id}`} className="eyebrow">
          In Today’s Words
        </h2>
      </div>
      <p className="prose-body mt-3 text-ink/90 text-pretty">{proverb.meaning}</p>
      {proverb.judgement && (
        <div className="mt-5 border-l-2 border-sage pl-4">
          <div className="flex items-center gap-2">
            <Scale size={16} className="text-sage-deep" aria-hidden />
            <h3 className="eyebrow">Where it needs judgement</h3>
          </div>
          <p className="mt-2 text-[calc(0.95rem*var(--reading-scale,1))] leading-relaxed text-ink/85 text-pretty">{proverb.judgement}</p>
        </div>
      )}
      <p className="mt-3 text-caption text-faint">
        {proverb.judgement ? 'Modern explanations written for Wize' : 'A modern explanation written for Wize'} — interpretation, not
        Scripture.
      </p>
      {proverb.context && (
        <details className="group mt-4 border-t border-line pt-1" open={openBackground || undefined}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-body-sm font-medium text-forest [&::-webkit-details-marker]:hidden">
            <ChevronDown size={16} className="transition-transform duration-300 group-open:rotate-180" aria-hidden />
            Background
          </summary>
          <p className="mt-2 text-body-sm leading-relaxed text-muted">{proverb.context}</p>
        </details>
      )}
    </section>
  );
}

export function PracticeSection({ proverb }: { proverb: Proverb }) {
  return (
    <section aria-labelledby={`practice-${proverb.id}`} className="rounded-2xl bg-panel px-6 py-6 text-panel-ink md:px-8">
      <div className="flex items-center gap-2">
        <Footprints size={16} className="text-panel-accent" aria-hidden />
        <h2 id={`practice-${proverb.id}`} className="text-micro font-semibold uppercase tracking-[0.16em] text-panel-accent">
          Live It Today
        </h2>
      </div>
      <p className="mt-3 font-serif text-title-sm leading-snug text-pretty md:text-title">{proverb.practice}</p>
    </section>
  );
}

export function TopicLinks({ proverb }: { proverb: Proverb }) {
  return (
    <ul className="flex flex-wrap gap-2 px-1" aria-label="Topics">
      {proverb.topics.map((t) => (
        <li key={t}>
          <Link to={`/explore?topic=${t}`} className="chip text-caption">
            {topicLabel(t)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
