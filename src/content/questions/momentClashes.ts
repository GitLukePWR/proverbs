import { confusableWith } from '../confusableGists';

/**
 * Studies that could fairly answer another's `moment` (`content/questions/`),
 * though their gists are easy to tell apart. "Which proverb speaks to this
 * moment?" and "Match each proverb to its moment" never offer one beside the
 * other. Added to `CONFUSABLE_GIST_GROUPS`, and read in both directions.
 */
const MOMENT_CLASHES: Readonly<Record<string, readonly string[]>> = {
  'prov-1-7': ['prov-3-5-6', 'prov-12-1', 'prov-13-20', 'prov-8-11', 'prov-27-17'],
  'prov-1-10': ['prov-29-25', 'prov-14-12', 'prov-11-1', 'prov-16-8'],
  'prov-2-6': ['prov-3-5-6', 'prov-30-5', 'prov-30-8-9'],
  'prov-3-5-6': ['prov-15-22', 'prov-16-3', 'prov-16-9', 'prov-18-10'],
  'prov-3-9-10': ['prov-27-1', 'prov-21-5', 'prov-30-8-9', 'prov-6-6-8'],
  'prov-3-11-12': ['prov-28-1', 'prov-5-21', 'prov-16-2', 'prov-24-16'],
  'prov-3-27': ['prov-24-33-34', 'prov-22-22-23', 'prov-28-13', 'prov-22-1', 'prov-21-3', 'prov-25-11'],
  'prov-4-23': ['prov-25-28', 'prov-13-20', 'prov-26-11', 'prov-22-24-25'],
  'prov-4-25-27': ['prov-25-28', 'prov-26-11', 'prov-5-21', 'prov-22-3', 'prov-14-30', 'prov-20-1'],
  'prov-5-21': ['prov-28-13', 'prov-10-9', 'prov-28-1', 'prov-12-22', 'prov-11-1'],
  'prov-6-6-8': ['prov-22-3', 'prov-14-23', 'prov-25-28', 'prov-18-9', 'prov-22-29'],
  'prov-6-16-19': ['prov-26-20', 'prov-18-21', 'prov-10-12', 'prov-26-17', 'prov-22-1'],
  'prov-8-11': ['prov-23-4-5', 'prov-16-8', 'prov-28-6', 'prov-13-20', 'prov-15-16-17'],
  'prov-9-8': ['prov-26-4-5', 'prov-27-6', 'prov-24-26', 'prov-25-11', 'prov-27-17'],
  'prov-10-4': ['prov-22-29', 'prov-16-18', 'prov-28-13'],
  'prov-10-9': ['prov-12-22', 'prov-5-21', 'prov-28-6', 'prov-11-1'],
  'prov-10-12': ['prov-17-28', 'prov-18-21', 'prov-20-22', 'prov-26-17', 'prov-15-16-17'],
  'prov-11-1': ['prov-28-6', 'prov-16-8', 'prov-18-9', 'prov-28-13', 'prov-22-1', 'prov-28-20'],
  'prov-11-2': ['prov-17-28', 'prov-12-15', 'prov-27-2', 'prov-30-32-33'],
  'prov-11-24-25': ['prov-30-8-9', 'prov-23-4-5', 'prov-25-21-22'],
  'prov-12-1': ['prov-27-6', 'prov-16-18', 'prov-27-17'],
  'prov-12-11': ['prov-24-27', 'prov-19-2', 'prov-25-28'],
  'prov-12-15': ['prov-16-18', 'prov-18-17', 'prov-11-2', 'prov-29-18'],
  'prov-12-18': ['prov-18-21', 'prov-17-28', 'prov-16-32', 'prov-19-11', 'prov-14-29', 'prov-29-11', 'prov-25-11'],
  'prov-12-22': ['prov-28-13', 'prov-16-8', 'prov-28-20', 'prov-28-6', 'prov-22-1', 'prov-29-25', 'prov-17-15', 'prov-29-18'],
  'prov-12-25': ['prov-17-17', 'prov-20-5', 'prov-21-13', 'prov-31-25-26', 'prov-17-22'],
  'prov-13-11': ['prov-14-15', 'prov-22-3', 'prov-14-12', 'prov-19-2'],
  'prov-13-12': ['prov-16-9', 'prov-24-16'],
  'prov-13-24': ['prov-17-15', 'prov-19-11', 'prov-24-26', 'prov-3-27', 'prov-31-4-5'],
  'prov-14-12': ['prov-22-3', 'prov-26-11', 'prov-16-18', 'prov-18-17', 'prov-15-22', 'prov-19-2', 'prov-14-15'],
  'prov-14-15': ['prov-21-5', 'prov-22-7', 'prov-31-30'],
  'prov-14-23': ['prov-27-1', 'prov-24-27', 'prov-24-33-34'],
  'prov-14-29': ['prov-18-13', 'prov-18-17', 'prov-26-4-5', 'prov-25-28', 'prov-25-11'],
  'prov-14-30': ['prov-24-17-18', 'prov-16-2', 'prov-23-4-5'],
  'prov-14-31': ['prov-23-10-11', 'prov-21-3'],
  'prov-15-1': ['prov-16-32', 'prov-19-11', 'prov-25-11', 'prov-26-4-5', 'prov-18-13', 'prov-17-28'],
  'prov-15-16-17': ['prov-17-22', 'prov-24-3-4'],
  'prov-15-22': ['prov-21-5', 'prov-14-15', 'prov-19-2', 'prov-27-17'],
  'prov-16-2': ['prov-27-2', 'prov-21-3', 'prov-19-17', 'prov-31-30'],
  'prov-16-3': ['prov-18-10', 'prov-27-1', 'prov-31-25-26', 'prov-30-5'],
  'prov-16-8': ['prov-28-13', 'prov-3-27'],
  'prov-16-9': ['prov-27-1'],
  'prov-16-18': ['prov-22-3', 'prov-18-9'],
  'prov-16-24': ['prov-27-2', 'prov-3-27', 'prov-22-29', 'prov-31-25-26', 'prov-18-21'],
  'prov-16-32': ['prov-18-21', 'prov-17-28', 'prov-25-28', 'prov-30-32-33', 'prov-20-22'],
  'prov-17-15': ['prov-24-26', 'prov-10-12', 'prov-19-11', 'prov-31-8-9', 'prov-24-11-12', 'prov-28-13', 'prov-18-17'],
  'prov-17-17': ['prov-20-5', 'prov-13-12', 'prov-31-30', 'prov-24-3-4'],
  'prov-17-22': ['prov-17-17', 'prov-24-16'],
  'prov-17-28': ['prov-18-13', 'prov-18-21', 'prov-26-17', 'prov-26-20', 'prov-29-11', 'prov-27-2', 'prov-26-4-5', 'prov-30-32-33', 'prov-25-11'],
  'prov-18-9': ['prov-22-29', 'prov-28-13', 'prov-28-20'],
  'prov-18-10': ['prov-31-25-26', 'prov-28-1'],
  'prov-18-13': ['prov-25-11', 'prov-20-5', 'prov-29-11', 'prov-29-7'],
  'prov-18-17': ['prov-26-17', 'prov-26-20', 'prov-29-7'],
  'prov-18-21': ['prov-26-20', 'prov-26-17', 'prov-29-11', 'prov-22-24-25'],
  'prov-18-24': ['prov-31-30'],
  'prov-19-2': ['prov-21-5', 'prov-24-27', 'prov-27-1'],
  'prov-19-11': ['prov-15-1', 'prov-30-32-33', 'prov-26-20', 'prov-20-22'],
  'prov-19-17': ['prov-25-21-22'],
  'prov-20-1': ['prov-25-28', 'prov-26-11', 'prov-22-3'],
  'prov-20-5': ['prov-24-11-12', 'prov-24-3-4'],
  'prov-20-22': ['prov-29-11', 'prov-14-29', 'prov-25-28'],
  'prov-21-3': ['prov-28-13', 'prov-22-1', 'prov-28-6', 'prov-29-18'],
  'prov-21-5': ['prov-22-7', 'prov-22-3', 'prov-24-27', 'prov-22-22-23'],
  'prov-21-13': ['prov-24-11-12', 'prov-20-5', 'prov-31-8-9', 'prov-27-23-24', 'prov-25-21-22'],
  'prov-22-1': ['prov-23-10-11', 'prov-28-20', 'prov-16-2'],
  'prov-22-3': ['prov-26-11', 'prov-27-23-24', 'prov-24-11-12', 'prov-4-23', 'prov-24-33-34', 'prov-22-7', 'prov-27-6'],
  'prov-22-6': ['prov-13-20'],
  'prov-22-7': ['prov-12-11', 'prov-24-27', 'prov-23-4-5', 'prov-22-22-23'],
  'prov-22-22-23': ['prov-28-20'],
  'prov-22-29': ['prov-27-2'],
  'prov-23-4-5': ['prov-30-8-9', 'prov-27-23-24'],
  'prov-23-10-11': ['prov-31-8-9', 'prov-11-1', 'prov-29-7', 'prov-24-11-12'],
  'prov-24-11-12': ['prov-31-8-9', 'prov-29-7', 'prov-28-13', 'prov-27-23-24', 'prov-26-17'],
  'prov-24-16': ['prov-26-11', 'prov-16-9'],
  'prov-24-26': ['prov-25-11', 'prov-27-17', 'prov-28-6', 'prov-28-20', 'prov-29-25', 'prov-26-4-5'],
  'prov-24-27': ['prov-27-1'],
  'prov-25-11': ['prov-27-6', 'prov-29-11'],
  'prov-25-28': ['prov-26-11', 'prov-29-11', 'prov-24-33-34', 'prov-31-4-5'],
  'prov-26-4-5': ['prov-26-17', 'prov-29-11'],
  'prov-27-6': ['prov-27-17', 'prov-14-12', 'prov-16-24', 'prov-31-30'],
  'prov-27-17': ['prov-12-15', 'prov-18-24', 'prov-14-12'],
  'prov-27-23-24': ['prov-24-3-4'],
  'prov-28-13': ['prov-30-32-33'],
  'prov-28-6': ['prov-29-18'],
  'prov-31-4-5': ['prov-6-6-8'],
  'prov-29-18': ['prov-17-15'],
};

const byStudy = new Map<string, Set<string>>();
const note = (a: string, b: string) => byStudy.set(a, (byStudy.get(a) ?? new Set<string>()).add(b));
for (const [id, others] of Object.entries(MOMENT_CLASHES)) {
  for (const other of others) {
    note(id, other);
    note(other, id);
  }
}

/** Study IDs whose moments (or gists) are too close to `id`'s to stand beside it. */
export const momentClashesWith = (id: string): readonly string[] => [...new Set([...confusableWith(id), ...(byStudy.get(id) ?? [])])];
