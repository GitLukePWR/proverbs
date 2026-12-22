import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { topicLabel } from '../content/topics';
import type { MasteryLevel } from '../domain/learning';
import type { Proverb } from '../domain/types';
import { MasteryIndicator } from './MasteryIndicator';

/**
 * A study in a list. `mastery` shows how well it is known (only pass it for
 * proverbs the learner has practised, so a list isn't a wall of "New").
 */
export function ProverbListItem({ proverb, trailing, mastery }: { proverb: Proverb; trailing?: React.ReactNode; mastery?: MasteryLevel }) {
  return (
    <div className="card group flex items-stretch transition-colors hover:border-line-strong">
      <Link to={`/proverb/${proverb.id}`} className="flex min-w-0 flex-1 items-start gap-4 rounded-2xl px-card py-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-serif text-title-sm text-forest">{proverb.reference}</span>
            <span className="text-caption text-faint">{proverb.topics.slice(0, 3).map(topicLabel).join('\u00a0· ')}</span>
          </div>
          <p className="mt-1.5 line-clamp-2 font-serif text-lead leading-relaxed text-ink/85">{proverb.text}</p>
          {mastery !== undefined && <MasteryIndicator level={mastery} className="mt-2.5" />}
        </div>
        <ChevronRight size={20} className="mt-1.5 shrink-0 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
      {trailing && <div className="flex items-center pr-3">{trailing}</div>}
    </div>
  );
}
