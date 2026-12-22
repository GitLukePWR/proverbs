import { Link } from 'react-router';
import { topicLabel } from '../../content/topics';
import { formatShortDate } from '../../domain/dates';
import type { CharacterLook } from '../../domain/character';
import type { DateKey, TopicId } from '../../domain/types';
import { Character } from '../character/Character';

/**
 * Who this is: the character, a title, since when they have been reflecting
 * and the areas they chose. `title` is where a name goes. "Reflecting since"
 * is the first saved reflection; Wize stores no join date, so with nothing
 * written there is no line at all.
 */
export function ProfileHeader({
  look,
  title,
  since,
  today,
  focusTopics,
}: {
  look: CharacterLook;
  title: string;
  since: DateKey | null;
  today: DateKey;
  focusTopics: readonly TopicId[];
}) {
  return (
    <header>
      <div className="flex items-center gap-4 md:gap-6">
        <Character look={look} size={88} className="shrink-0 md:h-28 md:w-28" />
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-display leading-tight tracking-[-0.015em] text-forest text-balance md:text-display-lg">{title}</h1>
          {since && (
            <p className="mt-1 text-ui leading-snug text-muted" data-profile-since>
              Reflecting since {since === today ? 'today' : <time dateTime={since}>{formatShortDate(since).replaceAll(' ', '\u00a0')}</time>}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 md:mt-5" data-profile-focus>
        {focusTopics.length > 0 && (
          <>
            <h2 className="sr-only">Focus areas</h2>
            <ul className="flex flex-wrap gap-2 py-2">
              {focusTopics.map((id) => (
                <li key={id} className="rounded-full bg-sage-wash px-3 py-1 text-body-sm text-forest">
                  {topicLabel(id)}
                </li>
              ))}
            </ul>
          </>
        )}
        <Link to="/settings#focus-areas" className="inline-flex min-h-11 items-center text-body-sm font-medium text-forest underline decoration-1 underline-offset-4">
          {focusTopics.length > 0 ? 'Change focus areas' : 'Choose focus areas'}
        </Link>
      </div>
    </header>
  );
}
