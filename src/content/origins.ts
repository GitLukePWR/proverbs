import { findOrigin, formatOriginRange, type OriginSection } from '../domain/origins';
import { curlyContent } from '../domain/typography';
import { DEFAULT_TRANSLATION_ID, getChapterVerses } from './translations';

/**
 * "Where it comes from": the sections of the Book of Proverbs, in order,
 * covering every verse of chapters 1–31 exactly once (`origins.test.ts`
 * checks this against the translation text).
 *
 * - Summaries report what the text itself says (its headings) and present
 *   scholarly views as views. They stay non-sectarian.
 * - Anything in double quotes is verbatim World English Bible text from the
 *   same section.
 * - IDs are permanent: never rename or reuse one.
 */
export const ORIGINS: readonly OriginSection[] = [
  {
    id: 'or-prologue',
    start: { chapter: 1, verse: 1 },
    end: { chapter: 9, verse: 18 },
    title: 'Introduction: a parent’s teaching and Lady Wisdom',
    summary:
      'The book opens with the heading "The proverbs of Solomon, the son of David, king of Israel" and a statement of its purpose. Chapters 1–9 are longer poems: a father urging his son to choose wisdom, and Wisdom pictured as a woman who calls out in public and invites people to her house. Their motto, "The fear of Yahweh is the beginning of knowledge", sets the tone for the whole book.',
    question: {
      prompt: 'Whose voice is heard most often in Proverbs 1–9?',
      options: ['A king’s officials, copying older sayings', 'A father teaching his son', 'A prophet speaking to a nation'],
      answerIndex: 1,
      explanation: 'Most of these chapters are a father’s appeals to his son, alongside poems in which Wisdom herself speaks.',
    },
  },
  {
    id: 'or-solomon-1',
    start: { chapter: 10, verse: 1 },
    end: { chapter: 22, verse: 16 },
    title: 'The proverbs of Solomon',
    summary:
      'Chapter 10 begins with its own heading, "The proverbs of Solomon." What follows are hundreds of short sayings, most of them two lines long, often setting the wise against the foolish or the righteous against the wicked. Many scholars think the collection gathers sayings that were handed down and added to over a long period.',
    question: {
      prompt: 'What form do most sayings in Proverbs 10:1–22:16 take?',
      options: ['Short sayings, usually of two lines', 'Long stories about kings', 'Songs written for worship'],
      answerIndex: 0,
      explanation: 'This collection is made of brief sayings, usually of two lines, that each stand on their own.',
    },
  },
  {
    id: 'or-words-of-the-wise',
    start: { chapter: 22, verse: 17 },
    end: { chapter: 24, verse: 22 },
    title: 'The words of the wise',
    summary:
      'This section starts with a fresh invitation: "Turn your ear, and listen to the words of the wise." Many scholars note close parallels with an Egyptian teaching text, the Instruction of Amenemope, especially in 22:17–23:11, and some link the "thirty excellent things" of 22:20 to its thirty chapters, though that reading of the Hebrew word is debated. How the two texts are related is also debated, but many take the likeness as a sign that Israel’s teachers knew the wisdom of neighbouring peoples.',
    question: {
      prompt: 'Which ancient text do many scholars compare with Proverbs 22:17–24:22?',
      options: ['The Epic of Gilgamesh, from Babylon', 'The Iliad, from Greece', 'The Instruction of Amenemope, from Egypt'],
      answerIndex: 2,
      explanation: 'Many scholars note close parallels with this Egyptian teaching text, especially in 22:17–23:11, though how the two are related is debated.',
    },
  },
  {
    id: 'or-more-sayings-of-the-wise',
    start: { chapter: 24, verse: 23 },
    end: { chapter: 24, verse: 34 },
    title: 'More sayings of the wise',
    summary:
      'A short heading, "These also are sayings of the wise", introduces a brief appendix. It warns against favouritism in judging and ends with a vivid scene: a field left to thorns and nettles because its owner would not work it.',
    question: {
      prompt: 'How does this short section end?',
      options: ['With a prayer for wisdom', 'With a lesson from a neglected, overgrown field', 'With a list of royal advisers'],
      answerIndex: 1,
      explanation: 'The speaker passes a lazy man’s field, overgrown and with its wall broken down, and draws a lesson about steady work.',
    },
  },
  {
    id: 'or-hezekiah',
    start: { chapter: 25, verse: 1 },
    end: { chapter: 29, verse: 27 },
    title: 'Proverbs of Solomon copied by Hezekiah’s men',
    summary:
      'Chapter 25 opens: "These also are proverbs of Solomon, which the men of Hezekiah king of Judah copied out." Hezekiah reigned in Judah long after Solomon, so the heading pictures scribes at his court gathering and preserving older sayings. Many of these proverbs work through vivid comparisons drawn from nature and everyday life.',
    question: {
      prompt: 'According to its heading, who copied out the proverbs in chapters 25–29?',
      options: ['The men of King Hezekiah', 'King Lemuel’s mother', 'Agur, the son of Jakeh'],
      answerIndex: 0,
      explanation: 'Proverbs 25:1 says these sayings of Solomon were copied out by the men of Hezekiah, king of Judah.',
    },
  },
  {
    id: 'or-agur',
    start: { chapter: 30, verse: 1 },
    end: { chapter: 30, verse: 33 },
    title: 'The words of Agur',
    summary:
      'Chapter 30 is headed "The words of Agur the son of Jakeh", a teacher not mentioned anywhere else in the Bible. He begins by confessing how little he understands, then prays for "neither poverty nor riches". Scholars differ on where his words end; the chapter goes on to group many observations in numbered lists, naming things in threes and fours.',
    question: {
      prompt: 'What is distinctive about many sayings in Proverbs 30?',
      options: ['They are written as letters to a king', 'They retell stories from Israel’s history', 'They group observations in numbered lists'],
      answerIndex: 2,
      explanation: 'Much of chapter 30 uses a numbered pattern, such as three things and then four, to point to wonders and warnings in everyday life.',
    },
  },
  {
    id: 'or-lemuel',
    start: { chapter: 31, verse: 1 },
    end: { chapter: 31, verse: 9 },
    title: 'The words of King Lemuel',
    summary:
      'These verses are introduced as "The words of King Lemuel—the revelation which his mother taught him". Lemuel is not mentioned anywhere else in the Bible, and this is teaching passed from a mother to her son, a king. She warns him against excess and urges him to use his power to speak up for the poor and needy.',
    question: {
      prompt: 'Who taught King Lemuel the words in Proverbs 31:1–9?',
      options: ['His mother', 'His father, King David', 'The men of Hezekiah'],
      answerIndex: 0,
      explanation: 'The heading says these are the words his mother taught him, urging him to use his power for people who cannot defend themselves.',
    },
  },
  {
    id: 'or-woman-of-strength',
    start: { chapter: 31, verse: 10 },
    end: { chapter: 31, verse: 31 },
    title: 'The woman of strength',
    summary:
      'The book closes with a poem that begins, "Who can find a worthy woman?" In Hebrew it is an acrostic: each of its 22 verses starts with the next letter of the alphabet. It praises a capable, hard-working woman whose strength and wisdom bless her household and community, and near its end it honours her reverence for Yahweh.',
    question: {
      prompt: 'What is special about this poem’s form in Hebrew?',
      options: ['Every line rhymes with the one before', 'Each verse begins with the next letter of the alphabet', 'It is a conversation between two speakers'],
      answerIndex: 1,
      explanation: 'Its 22 verses form an acrostic, running through the 22 letters of the Hebrew alphabet in order.',
    },
  },
];

/** The sections with curly quotes and apostrophes, as they are shown. */
const SHOWN_ORIGINS = ORIGINS.map(curlyContent);

/** The section of the book that contains Proverbs `chapter:verse`, if it exists. */
export function originFor(chapter: number, verse: number): OriginSection | undefined {
  return findOrigin(SHOWN_ORIGINS, chapter, verse);
}

const lastVerseOf = (chapter: number) => getChapterVerses(DEFAULT_TRANSLATION_ID, chapter).length;

/** Human-readable range for a section, e.g. "Proverbs 10:1–22:16" or "Proverbs 25–29". */
export function originRange(section: OriginSection): string {
  return formatOriginRange(section, lastVerseOf);
}
