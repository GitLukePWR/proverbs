import type { Greeting } from '../domain/greeting';

/**
 * The greeting on the label line above the date. It is laid out by the
 * heading's grid in TodayScreen: on a phone the opening sits beside the
 * day's arrows and the rest has the next row to itself, so neither has to
 * squeeze or push the arrows down; from md both run on as one line.
 */
/** Coming from onboarding, the line rises in: a small arrival that holds nothing up. */
export function GreetingLine({ greeting }: { greeting: Greeting }) {
  // A name can bring its own ending ("Ruth J.").
  const stop = /[.!?…]$/.test(greeting.opening) ? '' : '.';
  const arrive = greeting.kind === 'arrived' ? ' animate-rise' : '';
  return (
    <p id="day-greeting" className="contents text-body-sm leading-6 text-muted md:col-start-1 md:row-start-1 md:block" data-greeting={greeting.kind}>
      <span className={`col-start-1 row-start-1 min-w-0 font-medium text-forest text-balance wrap-anywhere${arrive}`}>{greeting.opening}{stop}</span>
      {greeting.detail && (
        <>
          {' '}
          <span className={`col-span-2 row-start-2${arrive}`}>{greeting.detail}</span>
        </>
      )}
    </p>
  );
}
