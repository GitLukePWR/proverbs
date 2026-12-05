import type { Journey } from '../domain/journeys';

/**
 * Curated journeys: five existing studies on one theme, in an order that
 * builds the idea step by step. Titles, summaries and step titles are
 * original Wize wording (interpretation, not Scripture); the Scripture and
 * commentary for each step come from its study.
 *
 * - Journey IDs are permanent. Never rename or reuse one.
 * - Steps reference study IDs, which are also permanent.
 * - Append new journeys to the end of the list.
 */
export const JOURNEYS: Journey[] = [
  {
    id: 'jr-words',
    title: 'Words that build',
    topic: 'speech',
    summary: 'How what you say shapes the people around you, and how to say hard things well.',
    outcome: 'Notice the weight of your words, listen before you answer, and choose words that heal rather than wound.',
    steps: [
      { proverbId: 'prov-18-21', title: 'Words carry weight' },
      { proverbId: 'prov-18-13', title: 'Listen before you answer' },
      { proverbId: 'prov-15-1', title: 'A gentle answer in a tense moment' },
      { proverbId: 'prov-12-18', title: 'Repair what careless words broke' },
      { proverbId: 'prov-25-11', title: 'The right word at the right time' },
    ],
  },
  {
    id: 'jr-anger',
    title: 'Slow to anger',
    topic: 'emotions',
    summary: 'These proverbs don’t ask you to deny anger. They’re about not letting it take charge.',
    outcome: 'Make room for a pause between feeling angry and acting on it, and learn when to let a small offence go.',
    steps: [
      { proverbId: 'prov-14-29', title: 'The pause where understanding works' },
      { proverbId: 'prov-29-11', title: 'Hold it back before you vent' },
      { proverbId: 'prov-25-28', title: 'Self-control as a wall, not a cage' },
      { proverbId: 'prov-16-32', title: 'The quieter kind of strength' },
      { proverbId: 'prov-19-11', title: 'Letting an offence go' },
    ],
  },
  {
    id: 'jr-work',
    title: 'Good work',
    topic: 'work',
    summary: 'Initiative, steady effort and skill, and holding your work with open hands.',
    outcome: 'Start before you are pushed, do the work well, test your plans with others, and commit the outcome to God rather than carrying it alone.',
    steps: [
      { proverbId: 'prov-6-6-8', title: 'Start without being told' },
      { proverbId: 'prov-10-4', title: 'Steady effort compounds' },
      { proverbId: 'prov-22-29', title: 'Take your craft seriously' },
      { proverbId: 'prov-15-22', title: 'Test your plans with others' },
      { proverbId: 'prov-16-3', title: 'Roll the weight onto God' },
    ],
  },
  {
    id: 'jr-money',
    title: 'Enough',
    topic: 'money',
    summary: 'A realistic look at earning, borrowing and giving, and at what counts as enough.',
    outcome: 'Think more clearly about chasing more, building slowly, debt and generosity, and name what "enough" means for you.',
    steps: [
      { proverbId: 'prov-23-4-5', title: 'Don’t wear yourself out for wealth' },
      { proverbId: 'prov-13-11', title: 'Build slowly, by hand' },
      { proverbId: 'prov-22-7', title: 'Take borrowing seriously' },
      { proverbId: 'prov-11-24-25', title: 'Open hands' },
      { proverbId: 'prov-30-8-9', title: 'A prayer for enough' },
    ],
  },
  {
    id: 'jr-teachable',
    title: 'Staying teachable',
    topic: 'humility',
    summary: 'Why the willingness to learn matters more than knowing a lot.',
    outcome: 'Welcome correction, seek out honest input, and notice where confidence has stopped you listening.',
    steps: [
      { proverbId: 'prov-1-7', title: 'Where knowledge begins' },
      { proverbId: 'prov-12-1', title: 'Welcome correction' },
      { proverbId: 'prov-12-15', title: 'Everyone feels right from the inside' },
      { proverbId: 'prov-27-17', title: 'Friends who sharpen you' },
      { proverbId: 'prov-16-18', title: 'The blind spots of pride' },
    ],
  },
];

const byId = new Map(JOURNEYS.map((j) => [j.id, j]));

export function getJourney(id: string): Journey | undefined {
  return byId.get(id);
}
