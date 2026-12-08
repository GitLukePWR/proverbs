import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOOK,
  isOutfitId,
  lookFor,
  newOutfits,
  nextOutfit,
  OUTFIT_IDS,
  OUTFITS,
  outfitToast,
  seenLevelFor,
  unlockedBetween,
  unlockedOutfits,
  unlockLabel,
  wornOutfit,
  xpToUnlock,
} from './character';
import { LEVELS, levelFor } from './habit';

describe('outfits', () => {
  it('has unique ids, starts with a free outfit and unlocks in level order, on named levels', () => {
    expect(new Set(OUTFITS.map((o) => o.id)).size).toBe(OUTFITS.length);
    expect(OUTFITS.map((o) => o.id)).toEqual([...OUTFIT_IDS]);
    expect(OUTFITS[0]!.level).toBe(1);
    expect(OUTFITS[0]!.id).toBe(DEFAULT_LOOK.outfit);
    for (let i = 1; i < OUTFITS.length; i++) expect(OUTFITS[i]!.level).toBeGreaterThan(OUTFITS[i - 1]!.level);
    for (const o of OUTFITS) expect(o.level).toBeLessThanOrEqual(LEVELS.length);
  });

  it('unlocks from the level alone', () => {
    expect(unlockedOutfits(1).map((o) => o.id)).toEqual(['linen']);
    expect(unlockedOutfits(levelFor(30).level).map((o) => o.id)).toEqual(['linen', 'scarf']);
    expect(unlockedOutfits(levelFor(1000).level).map((o) => o.id)).toEqual(['linen', 'scarf', 'cloak', 'shawl', 'robe']);
    expect(unlockedOutfits(levelFor(99999).level)).toHaveLength(OUTFITS.length);
  });

  it('never draws a locked outfit, whatever is stored', () => {
    expect(wornOutfit('mantle', 3).id).toBe('linen');
    expect(wornOutfit('cloak', 3).id).toBe('cloak');
    expect(lookFor({ ...DEFAULT_LOOK, outfit: 'lamplight', hairStyle: 'bun' }, 1)).toEqual({ ...DEFAULT_LOOK, outfit: 'linen', hairStyle: 'bun' });
  });

  it('says what is next, and how far away', () => {
    expect(nextOutfit(1)?.id).toBe('scarf');
    expect(nextOutfit(12)).toBeNull();
    const shawl = OUTFITS.find((o) => o.id === 'shawl')!;
    expect(unlockLabel(shawl)).toBe('Level 5 · Gleaner');
    expect(xpToUnlock(shawl, 200)).toBe(LEVELS[4]!.from - 200);
    expect(xpToUnlock(shawl, 5000)).toBe(0);
  });

  it('marks unlocked outfits new until the outfit screen is opened, never the starting one', () => {
    expect(newOutfits(1, 1)).toEqual([]);
    expect(newOutfits(5, 1).map((o) => o.id)).toEqual(['scarf', 'cloak', 'shawl']);
    expect(seenLevelFor(5)).toBe(5);
    expect(newOutfits(5, seenLevelFor(5))).toEqual([]);
    expect(newOutfits(7, seenLevelFor(5)).map((o) => o.id)).toEqual(['robe']);
    expect(seenLevelFor(4)).toBe(3);
  });

  it('works out what a level-up unlocked, and words the toast', () => {
    expect(unlockedBetween(2, 3).map((o) => o.id)).toEqual(['cloak']);
    expect(unlockedBetween(3, 4)).toEqual([]);
    expect(outfitToast(unlockedBetween(2, 3))).toBe('New outfit unlocked: Traveller’s cloak');
    expect(outfitToast(unlockedBetween(1, 5))).toBe('3 new outfits unlocked');
  });

  it('recognises only known ids', () => {
    expect(isOutfitId('cloak')).toBe(true);
    expect(isOutfitId('crown')).toBe(false);
    expect(isOutfitId(3)).toBe(false);
  });
});
