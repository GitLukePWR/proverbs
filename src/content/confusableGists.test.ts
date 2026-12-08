import { describe, expect, it } from 'vitest';
import { CONFUSABLE_GIST_GROUPS, confusableWith } from './confusableGists';
import { STUDY_IDS } from './library';

describe('confusable gists', () => {
  it('name only real studies, at least two per group, without repeats', () => {
    for (const group of CONFUSABLE_GIST_GROUPS) {
      expect(group.length).toBeGreaterThanOrEqual(2);
      expect(new Set(group).size).toBe(group.length);
      for (const id of group) expect(STUDY_IDS, id).toContain(id);
    }
  });

  it('is symmetric and never lists a study as confusable with itself', () => {
    for (const id of STUDY_IDS) {
      expect(confusableWith(id)).not.toContain(id);
      for (const other of confusableWith(id)) expect(confusableWith(other)).toContain(id);
    }
  });

  it.each([
    ['prov-16-8', 'prov-28-6'],
    ['prov-16-8', 'prov-15-16-17'],
    ['prov-28-6', 'prov-15-16-17'],
    ['prov-16-18', 'prov-11-2'],
    ['prov-14-29', 'prov-29-11'],
    ['prov-12-15', 'prov-15-22'],
    ['prov-10-4', 'prov-14-23'],
    ['prov-10-4', 'prov-21-5'],
    ['prov-14-23', 'prov-21-5'],
    ['prov-12-18', 'prov-15-1'],
    ['prov-13-20', 'prov-27-17'],
    ['prov-22-24-25', 'prov-13-20'],
    ['prov-10-12', 'prov-19-11'],
    ['prov-18-24', 'prov-17-17'],
    ['prov-19-17', 'prov-14-31'],
    ['prov-20-1', 'prov-31-4-5'],
    ['prov-24-17-18', 'prov-20-22'],
    ['prov-30-5', 'prov-3-5-6'],
    ['prov-24-33-34', 'prov-10-4'],
    ['prov-24-33-34', 'prov-27-23-24'],
    ['prov-24-33-34', 'prov-6-6-8'],
    ['prov-28-1', 'prov-10-9'],
    ['prov-28-1', 'prov-28-13'],
    ['prov-19-17', 'prov-11-24-25'],
    ['prov-10-12', 'prov-26-20'],
    ['prov-16-24', 'prov-25-11'],
    ['prov-23-10-11', 'prov-22-22-23'],
    ['prov-12-22', 'prov-11-1'],
    ['prov-24-26', 'prov-27-6'],
    ['prov-16-2', 'prov-12-15'],
    ['prov-5-21', 'prov-16-2'],
    ['prov-18-10', 'prov-30-5'],
    ['prov-14-15', 'prov-18-17'],
    ['prov-14-15', 'prov-22-3'],
    ['prov-13-24', 'prov-22-6'],
    ['prov-21-13', 'prov-19-17'],
    ['prov-28-20', 'prov-13-11'],
    ['prov-28-20', 'prov-28-6'],
    ['prov-12-11', 'prov-14-23'],
    ['prov-18-9', 'prov-10-4'],
    ['prov-8-11', 'prov-22-1'],
    ['prov-24-3-4', 'prov-24-27'],
    ['prov-2-6', 'prov-1-7'],
    ['prov-1-10', 'prov-13-20'],
    ['prov-3-9-10', 'prov-11-24-25'],
    ['prov-30-32-33', 'prov-29-11'],
    ['prov-30-32-33', 'prov-14-29'],
    ['prov-30-32-33', 'prov-15-1'],
    ['prov-30-32-33', 'prov-26-20'],
    ['prov-17-15', 'prov-11-1'],
    ['prov-17-15', 'prov-6-16-19'],
    ['prov-17-15', 'prov-21-3'],
    ['prov-31-25-26', 'prov-28-1'],
    ['prov-31-25-26', 'prov-27-1'],
    ['prov-4-25-27', 'prov-4-23'],
    ['prov-4-25-27', 'prov-14-12'],
  ])('keeps %s and %s apart', (a, b) => {
    expect(confusableWith(a)).toContain(b);
    expect(confusableWith(b)).toContain(a);
  });

  it('returns nothing for a study with a distinctive gist or an unknown ID', () => {
    expect(confusableWith('prov-22-29')).toEqual([]);
    expect(confusableWith('no-such-study')).toEqual([]);
  });
});
