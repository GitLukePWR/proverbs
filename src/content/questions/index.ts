import type { StudyQuestions } from '../../domain/types';
import { QUESTIONS_1_TO_9 } from './chapters1to9';
import { QUESTIONS_10_TO_14 } from './chapters10to14';
import { QUESTIONS_15_TO_19 } from './chapters15to19';
import { QUESTIONS_20_TO_24 } from './chapters20to24';
import { QUESTIONS_25_TO_31 } from './chapters25to31';

/** The practice questions written for each study, by study ID. */
export const QUESTIONS: Readonly<Record<string, StudyQuestions>> = {
  ...QUESTIONS_1_TO_9,
  ...QUESTIONS_10_TO_14,
  ...QUESTIONS_15_TO_19,
  ...QUESTIONS_20_TO_24,
  ...QUESTIONS_25_TO_31,
};

export const questionsFor = (studyId: string): StudyQuestions | undefined => QUESTIONS[studyId];
