/**
 * Studies whose gists say nearly the same thing. A lesson must never offer one
 * of these as a wrong answer for another in the same group: a learner could
 * fairly pick either. Groups are by study ID; a study may sit in more than one.
 * `confusableGists.test.ts` checks the IDs and the pairs below.
 */
export const CONFUSABLE_GIST_GROUPS: readonly (readonly string[])[] = [
  // Better a little, honestly or peacefully, than riches wrongly gained or held.
  ['prov-16-8', 'prov-28-6', 'prov-15-16-17', 'prov-22-1'],
  // Pride before a fall.
  ['prov-16-18', 'prov-11-2'],
  // Anger held in check.
  ['prov-14-29', 'prov-29-11', 'prov-16-32', 'prov-19-11'],
  // Listening to advice and correction.
  ['prov-12-15', 'prov-15-22', 'prov-12-1'],
  // Diligence and effort pay; laziness, talk and haste cost.
  ['prov-10-4', 'prov-14-23', 'prov-21-5', 'prov-13-11'],
  // Justice for the poor.
  ['prov-14-31', 'prov-22-22-23', 'prov-29-7', 'prov-31-8-9'],
  // Plans held under God's direction.
  ['prov-16-3', 'prov-16-9'],
  // Harsh words wound; gentle, thoughtful words calm and mend.
  ['prov-12-18', 'prov-15-1'],
  // The people around you shape and sharpen you.
  ['prov-13-20', 'prov-27-17', 'prov-22-24-25'],
  // How correction is received.
  ['prov-9-8', 'prov-12-1', 'prov-12-15'],
  ['prov-3-11-12', 'prov-12-1'],
  // Letting offences go.
  ['prov-10-12', 'prov-19-11'],
  // Quarrels die down when wrongs are not passed on.
  ['prov-10-12', 'prov-26-20'],
  // Loyal friends and family.
  ['prov-18-24', 'prov-17-17'],
  // Kindness to the poor is kindness to God.
  ['prov-19-17', 'prov-14-31', 'prov-11-24-25'],
  // Alcohol and clouded judgement.
  ['prov-20-1', 'prov-31-4-5'],
  // No gloating or getting even.
  ['prov-24-17-18', 'prov-20-22', 'prov-25-21-22'],
  // Neglect leads to want.
  ['prov-24-33-34', 'prov-10-4', 'prov-27-23-24', 'prov-6-6-8'],
  // Kind words restore.
  ['prov-16-24', 'prov-12-25', 'prov-12-18'],
  ['prov-16-24', 'prov-25-11'],
  // A crushed or heartsick spirit.
  ['prov-13-12', 'prov-17-22'],
  // Hear the whole story before answering.
  ['prov-18-17', 'prov-18-13'],
  // Integrity brings security.
  ['prov-28-1', 'prov-10-9', 'prov-28-13'],
  // Trusting God and his word.
  ['prov-30-5', 'prov-3-5-6', 'prov-29-25'],
  // S14 batch 2.
  // Joining in with the wrong company.
  ['prov-1-10', 'prov-13-20', 'prov-22-24-25'],
  // Where wisdom comes from.
  ['prov-2-6', 'prov-1-7'],
  // Giving and God's provision.
  ['prov-3-9-10', 'prov-11-24-25', 'prov-19-17'],
  // God sees what is hidden, motives included.
  ['prov-5-21', 'prov-16-2', 'prov-24-11-12'],
  // Our own view of ourselves is not the last word.
  ['prov-16-2', 'prov-12-15', 'prov-14-12'],
  // What God detests: lies and dishonesty.
  ['prov-6-16-19', 'prov-12-22', 'prov-11-1'],
  // Honest answers.
  ['prov-24-26', 'prov-27-6', 'prov-12-22'],
  // Worth more than wealth.
  ['prov-8-11', 'prov-22-1'],
  // Steady work and honest gain over quick riches.
  ['prov-12-11', 'prov-14-23', 'prov-10-4', 'prov-21-5', 'prov-13-11'],
  ['prov-28-20', 'prov-12-11', 'prov-13-11', 'prov-21-5', 'prov-23-4-5', 'prov-28-6', 'prov-16-8'],
  // Slack work does damage.
  ['prov-18-9', 'prov-10-4', 'prov-24-33-34'],
  // Loving correction of children.
  ['prov-13-24', 'prov-22-6', 'prov-3-11-12', 'prov-12-1'],
  // Checking before believing or acting.
  ['prov-14-15', 'prov-22-3', 'prov-18-17'],
  // God as a safe place.
  ['prov-18-10', 'prov-29-25', 'prov-30-5'],
  // Hearing the poor.
  ['prov-21-13', 'prov-14-31', 'prov-29-7', 'prov-19-17', 'prov-11-24-25', 'prov-3-27'],
  // God defends the defenceless.
  ['prov-23-10-11', 'prov-22-22-23'],
  // A house built well.
  ['prov-24-3-4', 'prov-24-27'],
  // Staying out of, and calming, quarrels.
  ['prov-26-17', 'prov-26-20'],
  ['prov-30-32-33', 'prov-29-11', 'prov-14-29', 'prov-15-1', 'prov-26-20'],
  // Twisted justice and what God detests.
  ['prov-17-15', 'prov-11-1', 'prov-6-16-19', 'prov-21-3'],
  // Facing the future with confidence.
  ['prov-31-25-26', 'prov-28-1', 'prov-27-1'],
  // Keeping to a path that is truly right.
  ['prov-4-25-27', 'prov-4-23', 'prov-14-12'],
];

/** IDs of studies whose gists are too close to `id`'s to serve as its distractors. */
export function confusableWith(id: string): string[] {
  const out = new Set<string>();
  for (const group of CONFUSABLE_GIST_GROUPS) {
    if (group.includes(id)) for (const other of group) if (other !== id) out.add(other);
  }
  return [...out];
}
