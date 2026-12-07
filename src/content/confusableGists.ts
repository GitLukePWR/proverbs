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
  ['prov-13-20', 'prov-27-17'],
];

/** IDs of studies whose gists are too close to `id`'s to serve as its distractors. */
export function confusableWith(id: string): string[] {
  const out = new Set<string>();
  for (const group of CONFUSABLE_GIST_GROUPS) {
    if (group.includes(id)) for (const other of group) if (other !== id) out.add(other);
  }
  return [...out];
}
