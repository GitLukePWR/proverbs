import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { services } from '../app/services';
import {
  type CharacterLook,
  DEFAULT_OUTFIT,
  type Earned,
  isUnlocked,
  type Item,
  type ItemId,
  type ItemKind,
  itemById,
  itemToast,
  lookFor,
  newItems,
  unlockedItems,
} from '../domain/character';
import { useHabit } from './useHabit';
import { quietStore, useAchievements } from './useProgress';
import { usePreferences } from './useStores';

/** What decides which items are unlocked, kept current: the level and the achievements reached. */
export function useEarned(): Earned {
  const { level } = useHabit().level;
  const { statuses } = useAchievements();
  return useMemo(() => ({ level, reached: new Set(statuses.filter((a) => a.earned).map((a) => a.id)) }), [level, statuses]);
}

export interface CharacterState {
  /** What to draw: the chosen look, less anything locked. */
  look: CharacterLook;
  have: Earned;
  /** The point on the level curve, for how far a level is. */
  levelXp: number;
  /** Unlocked items not yet looked at in Your character. */
  fresh: Item[];
  /** Put an item on. Refused (returns false) unless it is unlocked. */
  wear(id: ItemId): boolean;
  /** Take off the accessory or background, or go back to the plain tunic. */
  takeOff(kind: ItemKind): void;
  /** Change the figure itself: skin tone, hair. Never what it wears. */
  setAppearance(patch: Partial<Pick<CharacterLook, 'skinTone' | 'hairStyle' | 'hairColour'>>): void;
  /** Note these items as looked at. */
  markSeen(items: readonly Item[]): void;
}

/** The character, kept current with what is unlocked and the stored look. */
export function useCharacter(): CharacterState {
  const { outfit, accessory, backdrop, skinTone, hairStyle, hairColour, itemsSeen } = usePreferences();
  const { levelXp } = useHabit();
  const have = useEarned();
  const look = useMemo(
    () => lookFor({ outfit, accessory, backdrop, skinTone, hairStyle, hairColour }, have),
    [outfit, accessory, backdrop, skinTone, hairStyle, hairColour, have],
  );
  const fresh = useMemo(() => newItems(have, itemsSeen), [have, itemsSeen]);

  const wear = useCallback(
    (id: ItemId) => {
      const item = itemById(id);
      // Checked at the moment of wearing, not against what the screen showed.
      if (!isUnlocked(item, have)) return false;
      services.preferences.update({ [item.kind]: id });
      return true;
    },
    [have],
  );
  const takeOff = useCallback((kind: ItemKind) => services.preferences.update({ [kind]: kind === 'outfit' ? DEFAULT_OUTFIT : null }), []);
  const setAppearance = useCallback<CharacterState['setAppearance']>((patch) => services.preferences.update(patch), []);
  const markSeen = useCallback((items: readonly Item[]) => {
    const seen = services.preferences.repository.getSnapshot().itemsSeen;
    const more = items.map((i) => i.id).filter((id) => !seen.includes(id));
    if (more.length) services.preferences.update({ itemsSeen: [...seen, ...more] });
  }, []);

  return { look, have, levelXp, fresh, wear, takeOff, setAppearance, markSeen };
}

/**
 * Mounted once, in the app shell: when practice during this visit unlocks an
 * item, say so once, with a way to see it. Held while `quiet` (a lesson
 * under way, or writing) and shown once that ends, so it never interrupts.
 * Items already unlocked when the app opens, or that arrive with a restored
 * backup, are not announced; they wait, marked new, in Profile.
 */
export function useItemUnlocks(quiet: boolean, show: (message: string) => void) {
  const have = useEarned();
  const restored = useSyncExternalStore(quietStore.subscribe, quietStore.get, quietStore.get);
  const known = useRef<{ ids: Set<ItemId>; restored: number } | null>(null);
  const pending = useRef<Item[]>([]);
  useEffect(() => {
    const now = unlockedItems(have);
    const before = known.current;
    known.current = { ids: new Set(now.map((i) => i.id)), restored };
    if (!before || before.restored !== restored) return;
    // What is no longer unlocked (progress was cleared) is no longer waiting either.
    pending.current = [...pending.current.filter((i) => now.includes(i)), ...now.filter((i) => !before.ids.has(i.id))];
  }, [have, restored]);
  useEffect(() => {
    if (quiet || pending.current.length === 0) return;
    // Already looked at (in another tab, say): nothing to announce.
    const seen = services.preferences.repository.getSnapshot().itemsSeen;
    const unseen = pending.current.filter((i) => !seen.includes(i.id));
    pending.current = [];
    if (unseen.length) show(itemToast(unseen));
  });
}
