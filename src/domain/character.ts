import { levelName, levelStart } from './habit';
import {
  type AccessoryId,
  type AchievementDefinition,
  type AchievementId,
  ACHIEVEMENTS,
  type BackdropId,
  type Item,
  type ItemId,
  type ItemKind,
  ITEMS,
  type OutfitId,
  type Rarity,
  RARITY_FROM,
  RARITY_OF_TIER,
} from './progression';

/**
 * Your character: the small figure on the profile button and in Profile.
 * Pure rules, no React and no browser APIs (the items and what unlocks each
 * are in `progression.ts`, the drawing in `components/character/`, the
 * choices in preferences).
 *
 * The figure itself (face, skin tone, hair) is yours to set from the start.
 * What it wears unlocks with the level, or with an achievement; both come
 * only from practice. Only what you chose is stored: whether it is unlocked
 * is worked out every time, so a hand-edited choice of something locked
 * simply isn't drawn. Neither levels nor achievements are ever taken away
 * (only clearing your progress resets them), so an item stays unlocked.
 */

export type { AccessoryId, BackdropId, Item, ItemId, ItemKind, OutfitId } from './progression';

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
  /** Null for none. */
  accessory: AccessoryId | null;
  /** Null for the plain disc. */
  backdrop: BackdropId | null;
  skinTone: SkinTone;
  hairStyle: HairStyle;
  hairColour: HairColour;
}

export const DEFAULT_LOOK: CharacterLook = { outfit: DEFAULT_OUTFIT, accessory: null, backdrop: null, skinTone: 'tone-2', hairStyle: 'short', hairColour: 'brown' };

const includes = <T extends string>(list: readonly T[], value: unknown): value is T => typeof value === 'string' && (list as readonly string[]).includes(value);

export const itemsOf = (kind: ItemKind): Item[] => ITEMS.filter((i) => i.kind === kind);

export const isItemId = (v: unknown): v is ItemId => ITEMS.some((i) => i.id === v);
const isKind = (kind: ItemKind, v: unknown) => ITEMS.some((i) => i.kind === kind && i.id === v);
export const isOutfitId = (v: unknown): v is OutfitId => isKind('outfit', v);
export const isAccessoryId = (v: unknown): v is AccessoryId => isKind('accessory', v);
export const isBackdropId = (v: unknown): v is BackdropId => isKind('backdrop', v);
export const isSkinTone = (v: unknown): v is SkinTone => includes(SKIN_TONES, v);
export const isHairStyle = (v: unknown): v is HairStyle => includes(HAIR_STYLES, v);
export const isHairColour = (v: unknown): v is HairColour => includes(HAIR_COLOURS, v);

export function itemById(id: ItemId): Item {
  return ITEMS.find((i) => i.id === id) ?? ITEMS[0]!;
}

/* ------------------------------------------------------------------ */
/* Unlocking                                                           */
/* ------------------------------------------------------------------ */

/** What decides which items are unlocked: the level, and the achievements reached. */
export interface Earned {
  level: number;
  reached: ReadonlySet<AchievementId>;
}

export function isUnlocked({ unlock }: Pick<Item, 'unlock'>, have: Earned): boolean {
  return 'level' in unlock ? have.level >= unlock.level : have.reached.has(unlock.achievement);
}

/** Every item unlocked, in unlock order. */
export function unlockedItems(have: Earned): Item[] {
  return ITEMS.filter((i) => isUnlocked(i, have));
}

/**
 * The look to draw: each chosen item if it is unlocked, otherwise the plain
 * tunic, no accessory, no background. The one place the choices meet the
 * rules, so no stored value can dress the character in something not yet
 * unlocked.
 */
export function lookFor(look: CharacterLook, have: Earned): CharacterLook {
  const ok = (id: ItemId | null) => id !== null && isUnlocked(itemById(id), have);
  return {
    ...look,
    outfit: ok(look.outfit) ? look.outfit : DEFAULT_OUTFIT,
    accessory: ok(look.accessory) ? look.accessory : null,
    backdrop: ok(look.backdrop) ? look.backdrop : null,
  };
}

/** The look with one item put on in place of whatever else of its kind was worn. */
export function withItem(look: CharacterLook, item: Pick<Item, 'id' | 'kind'>): CharacterLook {
  return { ...look, [item.kind]: item.id };
}

/** The next item a level unlocks, or null when every one has. */
export function nextItem(level: number): Item | null {
  return ITEMS.find((i) => 'level' in i.unlock && i.unlock.level > level) ?? null;
}

/** The item reaching a level unlocks, if there is one. */
export function itemAtLevel(level: number): Item | null {
  return ITEMS.find((i) => 'level' in i.unlock && i.unlock.level === level) ?? null;
}

/** Unlocked items not yet looked at. The one everybody starts with is never "new". */
export function newItems(have: Earned, seen: readonly ItemId[]): Item[] {
  return unlockedItems(have).filter((i) => i.id !== DEFAULT_OUTFIT && !seen.includes(i.id));
}

/** The achievement that unlocks an item, or null when a level does. */
export function achievementFor({ unlock }: Pick<Item, 'unlock'>): AchievementDefinition | null {
  return 'achievement' in unlock ? (ACHIEVEMENTS.find((a) => a.id === unlock.achievement) ?? null) : null;
}

/** The item an achievement unlocks, if it unlocks one. */
export function itemFrom(id: AchievementId): Item | null {
  return ITEMS.find((i) => 'achievement' in i.unlock && i.unlock.achievement === id) ?? null;
}

/** What unlocks an item, e.g. "Level 5 · Gleaner" or "the achievement Thirty days running". */
export function unlockLabel(item: Pick<Item, 'unlock'>): string {
  if ('level' in item.unlock) return `Level ${item.unlock.level} · ${levelName(item.unlock.level)}`;
  return `the achievement “${achievementFor(item)?.title}”`;
}

/** XP still needed for the level that unlocks an item (0 once there), from a point on the level curve. */
export function xpToUnlock({ unlock }: Pick<Item, 'unlock'>, levelXp: number): number {
  return 'level' in unlock ? Math.max(0, levelStart(unlock.level) - Math.max(0, Math.floor(levelXp))) : 0;
}

/** How rare an item is: by its level, or by the tier of its achievement. */
export function rarityOf(item: Pick<Item, 'unlock'>): Rarity {
  if ('level' in item.unlock) {
    const { level } = item.unlock;
    return (['treasured', 'rare', 'fine'] as const).find((r) => level >= RARITY_FROM[r]) ?? 'everyday';
  }
  return RARITY_OF_TIER[achievementFor(item)?.tier ?? 'silver'];
}

const KIND_WORDS: Readonly<Record<ItemKind, string>> = { outfit: 'outfit', accessory: 'accessory', backdrop: 'background' };

/** "a new outfit", "3 new items": what is waiting to be looked at. */
export function newItemsLabel(items: readonly Pick<Item, 'kind'>[]): string {
  return items.length === 1 ? `new ${KIND_WORDS[items[0]!.kind]}` : `${items.length} new items`;
}

/** The toast for items newly unlocked during a visit. */
export function itemToast(items: readonly Pick<Item, 'kind' | 'name'>[]): string {
  if (items.length === 1) return `New ${KIND_WORDS[items[0]!.kind]} unlocked: ${items[0]!.name}`;
  return `${items.length} new items unlocked`;
}
