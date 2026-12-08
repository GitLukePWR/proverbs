import { useCallback, useEffect, useMemo, useRef } from 'react';
import { services } from '../app/services';
import {
  type CharacterLook,
  isUnlocked,
  lookFor,
  newOutfits,
  type Outfit,
  outfitById,
  type OutfitId,
  outfitToast,
  seenLevelFor,
  unlockedBetween,
} from '../domain/character';
import { useHabit } from './useHabit';
import { usePreferences } from './useStores';

export interface CharacterState {
  /** What to draw: the chosen look, with a locked outfit replaced by the default. */
  look: CharacterLook;
  /** The outfit as stored (may be locked only if storage was edited by hand). */
  chosen: OutfitId;
  level: number;
  totalXp: number;
  /** Unlocked outfits not yet looked at in the outfit screen. */
  fresh: Outfit[];
  /** Wear an outfit. Refused (returns false) unless the level unlocks it. */
  wear(id: OutfitId): boolean;
  /** Change the figure itself: skin tone, hair. Never the outfit. */
  setAppearance(patch: Partial<Pick<CharacterLook, 'skinTone' | 'hairStyle' | 'hairColour'>>): void;
  /** Note every unlocked outfit as looked at (the outfit screen was opened). */
  markSeen(): void;
}

/** The character, kept current with the level and the stored look. */
export function useCharacter(): CharacterState {
  const prefs = usePreferences();
  const { level, totalXp } = useHabit();
  const n = level.level;
  const look = useMemo(
    () => lookFor({ outfit: prefs.outfit, skinTone: prefs.skinTone, hairStyle: prefs.hairStyle, hairColour: prefs.hairColour }, n),
    [prefs.outfit, prefs.skinTone, prefs.hairStyle, prefs.hairColour, n],
  );
  const fresh = useMemo(() => newOutfits(n, prefs.outfitsSeenLevel), [n, prefs.outfitsSeenLevel]);

  const wear = useCallback(
    (id: OutfitId) => {
      // Checked against the level at the moment of wearing, not against what the screen showed.
      if (!isUnlocked(outfitById(id), n)) return false;
      services.preferences.update({ outfit: id });
      return true;
    },
    [n],
  );
  const setAppearance = useCallback<CharacterState['setAppearance']>((patch) => services.preferences.update(patch), []);
  const markSeen = useCallback(() => {
    const seen = seenLevelFor(n);
    if (services.preferences.repository.getSnapshot().outfitsSeenLevel < seen) services.preferences.update({ outfitsSeenLevel: seen });
  }, [n]);

  return { look, chosen: prefs.outfit, level: n, totalXp, fresh, wear, setAppearance, markSeen };
}

/**
 * Mounted once, in the app shell: when practice during this visit reaches a
 * level that unlocks an outfit, say so once, with a way to see it. Held
 * while `quiet` (a lesson under way, or writing) and shown once that ends,
 * so it never interrupts. Outfits already unlocked when the app opens are
 * not announced; they wait, marked new, in Profile.
 */
export function useOutfitUnlocks(level: number, quiet: boolean, show: (message: string) => void) {
  const from = useRef<number | null>(null);
  const pending = useRef<Outfit[]>([]);
  useEffect(() => {
    if (from.current === null) {
      from.current = level;
      return;
    }
    if (level > from.current) {
      pending.current = [...pending.current, ...unlockedBetween(from.current, level)];
      from.current = level;
    } else if (level < from.current) {
      // Progress was cleared: start counting again from here, with nothing to announce.
      pending.current = [];
      from.current = level;
    }
  }, [level]);
  useEffect(() => {
    if (quiet || pending.current.length === 0) return;
    // Already looked at in the outfit screen (in another tab, say): nothing to announce.
    const seen = services.preferences.repository.getSnapshot().outfitsSeenLevel;
    const unseen = pending.current.filter((o) => o.level > seen);
    pending.current = [];
    if (unseen.length) show(outfitToast(unseen));
  });
}
