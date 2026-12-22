import { curlyContent } from '../domain/typography';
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
const SOURCE: Journey[] = [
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
  // Seven more journeys (S8), so the Learn path has a journey for each main theme.
  {
    id: 'jr-friendship',
    title: 'Friends worth keeping',
    topic: 'relationships',
    summary: 'Who you spend your time with, and what makes a friendship last.',
    outcome: 'Notice how your company shapes you, invest in a few loyal friends, and value the friend who tells you the truth.',
    steps: [
      { proverbId: 'prov-13-20', title: 'You become like your company' },
      { proverbId: 'prov-22-24-25', title: 'Tempers are catching' },
      { proverbId: 'prov-18-24', title: 'A few close friends, not a crowd' },
      { proverbId: 'prov-17-17', title: 'Love that holds in every season' },
      { proverbId: 'prov-27-6', title: 'The friend who tells you the truth' },
    ],
  },
  {
    id: 'jr-integrity',
    title: 'Nothing to hide',
    topic: 'integrity',
    summary: 'Why honesty in small things makes for a steadier, freer life.',
    outcome: 'Deal fairly when no one is checking, own your mistakes quickly, and feel the ease of a clear conscience.',
    steps: [
      { proverbId: 'prov-10-9', title: 'The secure way to walk' },
      { proverbId: 'prov-11-1', title: 'Honest scales' },
      { proverbId: 'prov-22-1', title: 'A name worth more than money' },
      { proverbId: 'prov-28-13', title: 'Own it rather than hide it' },
      { proverbId: 'prov-28-1', title: 'The courage of a clear conscience' },
    ],
  },
  {
    id: 'jr-decisions',
    title: 'Deciding well',
    topic: 'decisions',
    summary: 'Slowing down, hearing every side and holding your plans with humility.',
    outcome: 'Pause before you rush, test what feels obviously right, hear the other side, and plan carefully while holding the outcome loosely.',
    steps: [
      { proverbId: 'prov-19-2', title: 'Enthusiasm needs understanding' },
      { proverbId: 'prov-18-17', title: 'Hear the other side' },
      { proverbId: 'prov-14-12', title: 'When it only seems right' },
      { proverbId: 'prov-21-5', title: 'Careful plans, not hasty ones' },
      { proverbId: 'prov-16-9', title: 'You plan, God directs' },
    ],
  },
  {
    id: 'jr-trust',
    title: 'Leaning on God',
    topic: 'faith',
    summary: 'What it looks like to trust God with decisions, fears and wrongs done to you.',
    outcome: 'Bring one real decision to God, loosen the grip of other people’s approval, and leave a score you want to settle in his hands.',
    steps: [
      { proverbId: 'prov-3-5-6', title: 'Trust with your whole heart' },
      { proverbId: 'prov-30-5', title: 'A word you can lean on' },
      { proverbId: 'prov-29-25', title: 'Free from the fear of people' },
      { proverbId: 'prov-3-11-12', title: 'Correction as a sign of love' },
      { proverbId: 'prov-20-22', title: 'Leave the score to God' },
    ],
  },
  {
    id: 'jr-justice',
    title: 'Speaking up',
    topic: 'justice',
    summary: 'Doing good when it is yours to do, and standing with people who have little power.',
    outcome: 'Do the good you owe without delay, learn what people on the margins face, and use your voice for someone who cannot.',
    steps: [
      { proverbId: 'prov-3-27', title: 'Don’t hold back good you can do' },
      { proverbId: 'prov-14-31', title: 'How you treat the poor' },
      { proverbId: 'prov-29-7', title: 'Take the trouble to understand' },
      { proverbId: 'prov-31-8-9', title: 'A voice for the voiceless' },
      { proverbId: 'prov-24-11-12', title: 'Don’t look away' },
    ],
  },
  {
    id: 'jr-heart',
    title: 'Guarding your heart',
    topic: 'emotions',
    summary: 'Your inner life: envy, worry, hope that is slow to come, and joy.',
    outcome: 'Pay attention to what is going on inside you, name envy and worry honestly, and make room for things that restore you.',
    steps: [
      { proverbId: 'prov-4-23', title: 'Where everything flows from' },
      { proverbId: 'prov-14-30', title: 'Peace instead of envy' },
      { proverbId: 'prov-12-25', title: 'When worry weighs you down' },
      { proverbId: 'prov-13-12', title: 'Hope that is slow to come' },
      { proverbId: 'prov-17-22', title: 'A cheerful heart' },
    ],
  },
  {
    id: 'jr-peace',
    title: 'Making peace',
    topic: 'relationships',
    summary: 'How quarrels keep going, and the small choices that let them end.',
    outcome: 'Stop feeding a quarrel, let offences go rather than replaying them, and treat even an opponent with grace.',
    steps: [
      { proverbId: 'prov-10-12', title: 'Love covers, hatred stirs' },
      { proverbId: 'prov-26-20', title: 'A fire without fuel' },
      { proverbId: 'prov-16-24', title: 'Words like honey' },
      { proverbId: 'prov-24-17-18', title: 'No gloating' },
      { proverbId: 'prov-25-21-22', title: 'Kindness to an enemy' },
    ],
  },
];

export const JOURNEYS: readonly Journey[] = SOURCE.map(curlyContent);

const byId = new Map(JOURNEYS.map((j) => [j.id, j]));

export function getJourney(id: string): Journey | undefined {
  return byId.get(id);
}
