import { describe, expect, it } from 'vitest';
import {
  achievementFor,
  DEFAULT_LOOK,
  type Earned,
  isAccessoryId,
  isBackdropId,
  isItemId,
  isOutfitId,
  itemById,
  itemFrom,
  itemToast,
  lookFor,
  newItems,
  newItemsLabel,
  nextItem,
  rarityOf,
  unlockedItems,
  unlockLabel,
  withItem,
  xpToUnlock,
} from './character';
import { levelStart } from './habit';
import type { AchievementId } from './progression';

const at = (level: number, ...reached: AchievementId[]): Earned => ({ level, reached: new Set(reached) });
const ids = (list: readonly { id: string }[]) => list.map((i) => i.id);

describe('items', () => {
  it('unlock from the level, or from an achievement whatever the level', () => {
    expect(ids(unlockedItems(at(1)))).toEqual(['linen']);
    expect(ids(unlockedItems(at(6)))).toEqual(['linen', 'scarf', 'cloak', 'dawn-hills', 'shawl', 'spectacles']);
    expect(ids(unlockedItems(at(1, 'run-30', 'days-10')))).toEqual(['linen', 'ember-pin']);
  });

  it('never draws anything locked, whatever is stored', () => {
    const chosen = { ...DEFAULT_LOOK, outfit: 'lamplight', accessory: 'ember-pin', backdrop: 'dawn-hills', hairStyle: 'bun' } as const;
    expect(lookFor(chosen, at(1))).toEqual({ ...DEFAULT_LOOK, hairStyle: 'bun' });
    expect(lookFor(chosen, at(4))).toEqual({ ...DEFAULT_LOOK, backdrop: 'dawn-hills', hairStyle: 'bun' });
    expect(lookFor(chosen, at(12, 'run-30'))).toEqual(chosen);
  });

  it('wears one of each kind', () => {
    const look = withItem(withItem(DEFAULT_LOOK, itemById('owl')), itemById('sparrow'));
    expect(look).toMatchObject({ outfit: 'linen', accessory: 'sparrow', backdrop: null });
  });

  it('says what is next, how to get it and how far away it is', () => {
    expect(nextItem(1)?.id).toBe('scarf');
    expect(nextItem(39)?.id).toBe('seasons');
    expect(nextItem(40)).toBeNull();
    const shawl = itemById('shawl');
    expect(unlockLabel(shawl)).toBe('Level 5 · Gleaner');
    expect(unlockLabel(itemById('owl'))).toBe('Level 37 · Elder');
    expect(xpToUnlock(shawl, 200)).toBe(levelStart(5) - 200);
    expect(xpToUnlock(shawl, 5000)).toBe(0);
    expect(unlockLabel(itemById('ember-pin'))).toBe('the achievement “Thirty days running”');
    expect(achievementFor(itemById('ember-pin'))?.id).toBe('run-30');
    expect(itemFrom('run-30')?.id).toBe('ember-pin');
    expect(itemFrom('days-10')).toBeNull();
  });

  it('marks unlocked items new until they are looked at, never the starting one', () => {
    expect(newItems(at(1), [])).toEqual([]);
    expect(ids(newItems(at(4, 'days-50'), ['cloak']))).toEqual(['scarf', 'dawn-hills', 'worn-path']);
    expect(newItems(at(3), ['scarf', 'cloak'])).toEqual([]);
  });

  it('words what is new and how rare it is', () => {
    expect(newItemsLabel([itemById('dawn-hills')])).toBe('new background');
    expect(newItemsLabel([itemById('scarf'), itemById('dawn-hills')])).toBe('2 new items');
    expect(itemToast([itemById('cloak')])).toBe('New outfit unlocked: Traveller’s cloak');
    expect(itemToast([itemById('cloak'), itemById('owl')])).toBe('2 new items unlocked');
    expect((['hood', 'mantle', 'leaf-earrings', 'shepherd', 'vineyard', 'scribe', 'worn-path', 'sunrise'] as const).map((id) => rarityOf(itemById(id)))).toEqual([
      'everyday',
      'fine',
      'fine',
      'rare',
      'rare',
      'treasured',
      'rare',
      'treasured',
    ]);
  });

  it('recognises only known ids, each as its own kind', () => {
    expect([isOutfitId('cloak'), isAccessoryId('owl'), isBackdropId('vineyard'), isItemId('owl')]).toEqual([true, true, true, true]);
    expect([isOutfitId('owl'), isAccessoryId('cloak'), isBackdropId('owl'), isItemId('crown'), isOutfitId(3), isAccessoryId(null)]).toEqual(Array(6).fill(false));
  });
});
