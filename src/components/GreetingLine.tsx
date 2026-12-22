import type { Greeting } from '../domain/greeting';

/**
 * The greeting on the label line above the date. It is laid out by the
 * heading's grid in TodayScreen: on a phone the opening sits beside the
 * day's arrows and the rest has the next row to itself, so neither has to
 * squeeze or push the arrows down; from md both run on as one line.
 */
export function GreetingLine({ greeting }: { greeting: Greeting }) {
  return (
    <p className="contents text-body-sm leading-6 text-muted md:col-start-1 md:row-start-1 md:block" data-greeting={greeting.kind}>
      <span className="col-start-1 row-start-1 font-medium text-forest text-balance">{greeting.opening}.</span>
      {greeting.detail && (
        <>
          {' '}
          <span className="col-span-2 row-start-2">{greeting.detail}</span>
        </>
      )}
    </p>
  );
}
