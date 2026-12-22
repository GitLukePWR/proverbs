import type { WelcomeBack } from './habit';

/**
 * The one line that greets the user on Today, chosen from what Wize already
 * stores. Pure rules: the first that fits wins, and there is never more than
 * one. A message whose facts are missing is left out or loses only the
 * missing part, so nothing is made up. It says what is here, never what was
 * missed, and never repeats plan or journal text: someone may be looking
 * over the user's shoulder.
 */

export type DayPart = 'night' | 'morning' | 'afternoon' | 'evening';

/** The hour each part of the day starts, in order. Night is the small hours, when "Good morning" and "Good evening" both sound wrong. */
const DAY_PARTS: readonly { part: DayPart; from: number }[] = [
  { part: 'night', from: 0 },
  { part: 'morning', from: 5 },
  { part: 'afternoon', from: 12 },
  { part: 'evening', from: 18 },
];

export function dayPartAt(now: Date): DayPart {
  const hour = now.getHours();
  return DAY_PARTS.filter((p) => hour >= p.from).at(-1)?.part ?? 'night';
}

/** When the next part of the day starts (the next local midnight after evening). */
export function nextDayPart(now: Date): Date {
  const next = DAY_PARTS.find((p) => p.from > now.getHours())?.from ?? 24;
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), next);
}

const HELLO: Record<DayPart, string> = {
  night: 'Hello',
  morning: 'Good morning',
  afternoon: 'Good afternoon',
  evening: 'Good evening',
};

export type GreetingKind = 'finished' | 'in-lesson' | 'freeze' | 'back-soon' | 'back' | 'back-long' | 'plan' | 'practised' | 'arrived' | 'new-day';

/** The greetings after missed days, shown as a card that can be closed. */
const RETURN_KINDS: readonly GreetingKind[] = ['freeze', 'back-soon', 'back', 'back-long'];
export const isReturnGreeting = (greeting: Greeting): boolean => RETURN_KINDS.includes(greeting.kind);

export interface Greeting {
  kind: GreetingKind;
  /** The first sentence, without its full stop. A hello ends with the name, if one is set ("Good morning, Ruth"). */
  opening: string;
  /** The second sentence, or null when the opening says it all. */
  detail: string | null;
}

export interface GreetingFacts {
  dayPart: DayPart;
  /** Today's session is complete. */
  finished: boolean;
  /** Something of today's session is done, but not all of it. */
  practised: boolean;
  /** Today's lesson, as answered so far. */
  lesson: { answered: number; total: number };
  /** Set while the welcome back after missed days is due (see welcomeBackFor). */
  away: WelcomeBack | null;
  /** The theme of today's proverb, as it reads mid-sentence; null when it has none. */
  topic: string | null;
  /** Reflections written so far. */
  reflections: number;
  /** A plan was written yesterday, and the user has not yet said how it went. */
  plannedYesterday: boolean;
  /** Setting up Wize was finished a moment ago. */
  arrived: boolean;
  /** What to call the user, or null when they have not said. */
  name: string | null;
}

/** Whole days missed from which a return is a fresh start rather than a pick-up. */
const LONG_BREAK_DAYS = 14;
const SHORT_BREAK_DAYS = 2;

/** A hello, by name if there is one. Only a hello takes the name: in every line it would soon sound like a sales letter. */
const to = (hello: string, name: string | null) => (name ? `${hello}, ${name}` : hello);

const TODAYS_PROVERB = 'Here’s today’s proverb.';

/**
 * What to say after missed days. Covered days come first: the streak is the
 * news. Then by whole days missed: 1–2, 3–13, 14 or more.
 */
function awayGreeting(away: WelcomeBack, { topic, reflections, name }: Pick<GreetingFacts, 'topic' | 'reflections' | 'name'>): Greeting {
  if (away.streakKept) {
    const covered = away.coveredDays.length;
    return {
      kind: 'freeze',
      opening: covered === 1 ? 'A streak freeze covered yesterday' : `Streak freezes covered the last ${covered} days`,
      detail: `You’re on ${away.streak} ${away.streak === 1 ? 'day' : 'days'}.`,
    };
  }
  if (away.daysAway <= SHORT_BREAK_DAYS) {
    return { kind: 'back-soon', opening: to('Good to see you', name), detail: topic ? `Today’s proverb is about ${topic}.` : TODAYS_PROVERB };
  }
  if (away.daysAway < LONG_BREAK_DAYS) {
    const kept =
      reflections === 0 ? TODAYS_PROVERB : reflections === 1 ? 'Your reflection is right where you left it.' : `Your ${reflections} reflections are right where you left them.`;
    return { kind: 'back', opening: to('Welcome back', name), detail: kept };
  }
  return { kind: 'back-long', opening: to('Welcome back', name), detail: 'Start small: one proverb, two minutes.' };
}

/** The greeting for Today. The first rule that fits wins: today's own progress, then a return, then yesterday's plan, then the time of day. */
export function greetingFor(facts: GreetingFacts): Greeting {
  const { dayPart, lesson } = facts;
  const hello = to(HELLO[dayPart], facts.name);
  if (facts.finished) return { kind: 'finished', opening: 'That’s today done', detail: null };
  if (lesson.answered > 0 && lesson.answered < lesson.total) {
    return { kind: 'in-lesson', opening: `You’re ${lesson.answered} of ${lesson.total} through today’s lesson`, detail: null };
  }
  if (facts.away) return awayGreeting(facts.away, facts);
  if (facts.arrived) return { kind: 'arrived', opening: to('You’re all set', facts.name), detail: TODAYS_PROVERB };
  if (facts.plannedYesterday) return { kind: 'plan', opening: hello, detail: 'Yesterday you planned one thing to try.' };
  if (facts.practised) return { kind: 'practised', opening: hello, detail: null };
  return { kind: 'new-day', opening: hello, detail: dayPart === 'evening' ? 'There’s still room for one proverb.' : TODAYS_PROVERB };
}
