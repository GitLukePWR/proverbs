import { LEVELS } from './habit';

/**
 * Your character: the small figure on the profile button and in Profile.
 * Pure data and rules, no React and no browser APIs (drawn by
 * `components/character/Character.tsx`, stored in preferences).
 *
 * The figure itself (face, skin tone, hair) is yours to set from the start.
 * Outfits unlock with the level, which comes from XP, which comes only from
 * practice (`domain/habit.ts`). Nothing about outfits is stored except which
 * one you chose: whether it is unlocked is worked out from the level every
 * time, so a hand-edited choice of a locked outfit simply shows the default.
 * XP never goes down (only "Clear progress" resets it), so an outfit, once
 * unlocked, stays unlocked.
 */

export const OUTFIT_IDS = ['linen', 'scarf', 'cloak', 'shawl', 'robe', 'hood', 'mantle', 'lamplight'] as const;
export type OutfitId = (typeof OUTFIT_IDS)[number];

export interface Outfit {
  id: OutfitId;
  name: string;
  /** The level that unlocks it (1 = from the start). */
  level: number;
  /** One calm line about it. */
  note: string;
}

/**
 * The collection, in unlock order. Spaced along the named levels so a new
 * outfit comes every week or two of steady practice at first, then every
 * month or so; never a reason to grind. Append new outfits at the end of
 * their level's place; never reuse or rename an id (stored in preferences).
 */
export const OUTFITS: readonly Outfit[] = [
  { id: 'linen', name: 'Linen tunic', level: 1, note: 'Plain and comfortable. Where everyone begins.' },
  { id: 'scarf', name: 'Morning scarf', level: 2, note: 'For the first few mornings you made time to listen.' },
  { id: 'cloak', name: 'Traveller’s cloak', level: 3, note: 'For setting out to look for wisdom.' },
  { id: 'shawl', name: 'Gleaner’s shawl', level: 5, note: 'For gathering what others pass by.' },
  { id: 'robe', name: 'Student’s robe', level: 7, note: 'For someone who keeps coming back to learn.' },
  { id: 'hood', name: 'Evergreen hood', level: 9, note: 'Steady in any weather.' },
  { id: 'mantle', name: 'Counsellor’s mantle', level: 10, note: 'For one who listens before they speak.' },
  { id: 'lamplight', name: 'Lamplight robe', level: 12, note: 'For a lifelong learner. Wisdom is a lamp to the feet.' },
];

export const DEFAULT_OUTFIT: OutfitId = 'linen';

export const SKIN_TONES = ['tone-1', 'tone-2', 'tone-3', 'tone-4', 'tone-5'] as const;
export type SkinTone = (typeof SKIN_TONES)[number];
export const SKIN_TONE_LABELS: Record<SkinTone, string> = {
  'tone-1': 'Light',
  'tone-2': 'Light medium',
  'tone-3': 'Medium',
  'tone-4': 'Medium deep',
  'tone-5': 'Deep',
};

export const HAIR_STYLES = ['short', 'long', 'curly', 'bun', 'cropped'] as const;
export type HairStyle = (typeof HAIR_STYLES)[number];
export const HAIR_STYLE_LABELS: Record<HairStyle, string> = {
  short: 'Short',
  long: 'Long',
  curly: 'Curly',
  bun: 'Bun',
  cropped: 'Close-cropped',
};

export const HAIR_COLOURS = ['black', 'brown', 'auburn', 'blonde', 'grey'] as const;
export type HairColour = (typeof HAIR_COLOURS)[number];
export const HAIR_COLOUR_LABELS: Record<HairColour, string> = {
  black: 'Black',
  brown: 'Brown',
  auburn: 'Auburn',
  blonde: 'Blonde',
  grey: 'Grey',
};

/** Everything that shapes how the character looks. */
export interface CharacterLook {
  outfit: OutfitId;
  skinTone: SkinTone;
  hairStyle: HairStyle;
  hairColour: HairColour;
}

export const DEFAULT_LOOK: CharacterLook = { outfit: DEFAULT_OUTFIT, skinTone: 'tone-2', hairStyle: 'short', hairColour: 'brown' };

const includes = <T extends string>(list: readonly T[], value: unknown): value is T => typeof value === 'string' && (list as readonly string[]).includes(value);

export const isOutfitId = (v: unknown): v is OutfitId => includes(OUTFIT_IDS, v);
export const isSkinTone = (v: unknown): v is SkinTone => includes(SKIN_TONES, v);
export const isHairStyle = (v: unknown): v is HairStyle => includes(HAIR_STYLES, v);
export const isHairColour = (v: unknown): v is HairColour => includes(HAIR_COLOURS, v);

export function outfitById(id: OutfitId): Outfit {
  return OUTFITS.find((o) => o.id === id) ?? OUTFITS[0]!;
}

export function isUnlocked(outfit: Outfit, level: number): boolean {
  return level >= outfit.level;
}

/** Every outfit the level unlocks, in unlock order. */
export function unlockedOutfits(level: number): Outfit[] {
  return OUTFITS.filter((o) => isUnlocked(o, level));
}

/**
 * The outfit to draw: the chosen one if the level unlocks it, otherwise the
 * default. The one place the choice meets the rules, so no stored value can
 * dress the character in something not yet earned.
 */
export function wornOutfit(chosen: OutfitId, level: number): Outfit {
  const outfit = outfitById(chosen);
  return isUnlocked(outfit, level) ? outfit : outfitById(DEFAULT_OUTFIT);
}

/** The look to draw, with the outfit checked against the level. */
export function lookFor(look: CharacterLook, level: number): CharacterLook {
  return { ...look, outfit: wornOutfit(look.outfit, level).id };
}

/** The next outfit still to unlock, or null when every one is. */
export function nextOutfit(level: number): Outfit | null {
  return OUTFITS.find((o) => !isUnlocked(o, level)) ?? null;
}

/**
 * Unlocked outfits not yet looked at: those above the highest unlock level
 * already seen in the outfit screen. The starting outfit is never "new".
 */
export function newOutfits(level: number, seenLevel: number): Outfit[] {
  const seen = Math.max(1, seenLevel);
  return unlockedOutfits(level).filter((o) => o.level > seen);
}

/** The highest unlock level among the outfits the level unlocks: what "seen" becomes after a look. */
export function seenLevelFor(level: number): number {
  return Math.max(1, ...unlockedOutfits(level).map((o) => o.level));
}

/** The name of the level an outfit needs, e.g. "Level 5 · Gleaner". */
export function unlockLabel(outfit: Outfit): string {
  const name = LEVELS[outfit.level - 1]?.name;
  return name ? `Level ${outfit.level} · ${name}` : `Level ${outfit.level}`;
}

/** XP still needed to unlock an outfit (0 once unlocked). */
export function xpToUnlock(outfit: Outfit, totalXp: number): number {
  const from = LEVELS[outfit.level - 1]?.from ?? 0;
  return Math.max(0, from - Math.max(0, Math.floor(totalXp)));
}

/** The toast for outfits newly unlocked during a visit. */
export function outfitToast(outfits: readonly Outfit[]): string {
  if (outfits.length === 1) return `New outfit unlocked: ${outfits[0]!.name}`;
  return `${outfits.length} new outfits unlocked`;
}

/** Outfits whose level lies above `from` and at or below `to`: the ones a level-up from `from` to `to` unlocked. */
export function unlockedBetween(from: number, to: number): Outfit[] {
  return OUTFITS.filter((o) => o.level > from && o.level <= to);
}
