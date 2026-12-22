import { Check, Lock } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Character } from '../components/character/Character';
import { FullPage } from '../components/FullPage';
import { PROFILE_CHARACTER_ID } from '../components/ProfileButton';
import { SegmentedTabs } from '../components/SegmentedTabs';
import {
  achievementFor,
  type CharacterLook,
  HAIR_COLOUR_LABELS,
  HAIR_COLOURS,
  HAIR_STYLE_LABELS,
  HAIR_STYLES,
  isUnlocked,
  type Item,
  itemById,
  type ItemId,
  type ItemKind,
  itemsOf,
  rarityOf,
  SKIN_TONE_LABELS,
  SKIN_TONES,
  unlockLabel,
  withItem,
  xpToUnlock,
} from '../domain/character';
import { progressNow } from '../domain/achievements';
import { formatXp } from '../domain/habit';
import { useHabit } from '../hooks/useHabit';
import { LAST_REWARD_LEVEL, RARITY_LABELS } from '../domain/progression';
import { useCharacter } from '../hooks/useCharacter';
import { useAchievements } from '../hooks/useProgress';
import { services } from '../app/services';

const KINDS: readonly { id: ItemKind; label: string; one: string }[] = [
  { id: 'outfit', label: 'Outfits', one: 'outfit' },
  { id: 'accessory', label: 'Accessories', one: 'accessory' },
  { id: 'backdrop', label: 'Backgrounds', one: 'background' },
];
const kindOf = (id: ItemKind) => KINDS.find((k) => k.id === id)!;

/* Swatch colours for the appearance choices: the same as the drawing's. */
const TONE_SWATCH = { 'tone-1': '#f4d8c2', 'tone-2': '#e2b38e', 'tone-3': '#c58a60', 'tone-4': '#8f5d3e', 'tone-5': '#5d3a27' } as const;
const HAIR_SWATCH = { black: '#272120', brown: '#5b3826', auburn: '#91462a', blonde: '#d4a65e', grey: '#aaa59c' } as const;

/** The kind to open on: where the new things are, if they are all of a kind (or none is an outfit). */
const firstKind = (fresh: readonly Item[]): ItemKind => (fresh.length === 0 || fresh.some((i) => i.kind === 'outfit') ? 'outfit' : fresh[0]!.kind);

/**
 * Your character (Profile › Your character), a full page. One preview at
 * the top shows whatever you last chose below on your character as it is
 * now: wear it if it is unlocked, or see what unlocks it if not. Under the
 * outfits, accessories and backgrounds, the figure itself (skin tone, hair),
 * which changes as soon as you choose.
 */
export function CharacterScreen() {
  const { look, have, levelXp, fresh, wear, takeOff, setAppearance, markSeen } = useCharacter();
  // "New" is what was new when the screen opened: looking marks it seen, but the marks stay for this visit.
  const [opened] = useState(fresh);
  const [kind, setKind] = useState<ItemKind>(() => firstKind(fresh));
  const [previewId, setPreviewId] = useState<ItemId>(() => (fresh.length === 1 ? fresh[0]!.id : look.outfit));
  const [announcement, setAnnouncement] = useState('');
  const previewRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);

  // Each list is marked as looked at when it is shown.
  useEffect(() => markSeen(fresh.filter((i) => i.kind === kind)), [markSeen, fresh, kind]);

  const preview = itemById(previewId);
  const unlocked = isUnlocked(preview, have);
  const wearing = look[preview.kind] === previewId;
  const items = itemsOf(kind);

  const choose = (item: Item) => {
    setPreviewId(item.id);
    // On a phone the preview can be above the fold once you've scrolled to the items.
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    previewRef.current?.scrollIntoView?.({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };

  // The button just pressed is about to go: leave focus on the item, not the top of the page.
  const keepFocus = () => nameRef.current?.focus({ preventScroll: true });
  const wearPreview = () => {
    if (!wear(previewId)) return;
    keepFocus();
    setAnnouncement(preview.kind === 'backdrop' ? `${preview.name} is now your background.` : `Now wearing the ${preview.name}.`);
  };
  const takeOffPreview = () => {
    takeOff(preview.kind);
    keepFocus();
    setAnnouncement(`${preview.name} removed.`);
  };

  return (
    <FullPage fallback="/profile" returnFocus={PROFILE_CHARACTER_ID}>
      <h1 className="font-serif text-display leading-tight tracking-[-0.015em] text-forest md:text-display-lg">Your character</h1>
      <p className="mt-1.5 max-w-prose text-ui leading-relaxed text-muted">
        Something new unlocks at every level up to {LAST_REWARD_LEVEL}, and some achievements unlock more. Use anything you’ve unlocked, as often as you like. It changes nothing else.
      </p>

      <section
        ref={previewRef}
        aria-labelledby="character-preview-name"
        className="card mt-6 flex scroll-mt-24 items-center gap-5 p-card md:gap-7"
        data-character-preview={previewId}
      >
        <div key={`${previewId}-${wearing}`} className={`shrink-0 ${wearing ? 'animate-pop' : ''}`}>
          <Character
            look={withItem(look, preview)}
            size={112}
            className={`md:h-[8.5rem] md:w-[8.5rem] ${unlocked ? '' : 'opacity-60'}`}
            label={`Your character ${preview.kind === 'backdrop' ? 'in front of' : preview.kind === 'outfit' ? 'in' : 'with'} the ${preview.name}${unlocked ? '' : ', a preview'}`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <h2 ref={nameRef} tabIndex={-1} id="character-preview-name" className="outline-none font-serif text-title leading-snug text-forest">
            {preview.name}
          </h2>
          <p className="mt-0.5 text-caption text-muted" data-character-rarity>
            {RARITY_LABELS[rarityOf(preview)]} {kindOf(preview.kind).one}
          </p>
          <p className="mt-1.5 text-body-sm leading-snug text-muted">{preview.note}</p>
          <div className="mt-3">
            {wearing ? (
              <div className="flex flex-wrap items-center gap-x-4">
                <p className="inline-flex min-h-11 items-center gap-1.5 text-body-sm font-semibold text-sage-deep" data-character-status="wearing">
                  <Check size={16} aria-hidden /> {preview.kind === 'backdrop' ? 'In use' : 'Wearing now'}
                </p>
                {preview.kind !== 'outfit' && (
                  <button type="button" className="min-h-11 text-body-sm font-medium text-forest underline decoration-1 underline-offset-4" onClick={takeOffPreview}>
                    {preview.kind === 'backdrop' ? 'Use a plain background' : 'Take it off'}
                  </button>
                )}
              </div>
            ) : unlocked ? (
              <button type="button" className="btn-primary" onClick={wearPreview} data-character-wear>
                {preview.kind === 'backdrop' ? 'Use this' : 'Wear this'}
              </button>
            ) : (
              <p className="flex items-start gap-1.5 text-body-sm leading-snug text-ink" data-character-status="locked">
                <Lock size={16} className="mt-0.5 shrink-0 text-muted" aria-hidden />
                <HowToUnlock item={preview} levelXp={levelXp} />
              </p>
            )}
          </div>
        </div>
      </section>
      <p aria-live="polite" className="sr-only" data-testid="character-announcement">
        {announcement}
      </p>

      <section aria-label="Things to wear" className="mt-section">
        <SegmentedTabs
          label="Things to wear"
          idPrefix="character"
          value={kind}
          onChange={setKind}
          items={KINDS.map(({ id, label }) => ({ id, label, badge: fresh.filter((i) => i.kind === id).length, badgeLabel: 'new' }))}
        />
        <div role="tabpanel" id={`character-panel-${kind}`} aria-labelledby={`character-tab-${kind}`} className="mt-4">
          <p className="text-body-sm text-muted" data-character-count>
            {items.filter((i) => isUnlocked(i, have)).length} of {items.length} unlocked
          </p>
          <ul className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:gap-3">
            {items.map((item) => (
              <li key={item.id}>
                <ItemTile
                  item={item}
                  look={look}
                  unlocked={isUnlocked(item, have)}
                  wearing={look[item.kind] === item.id}
                  previewing={item.id === previewId}
                  isNew={opened.some((o) => o.id === item.id)}
                  onChoose={() => choose(item)}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="character-appearance" className="mt-section">
        <h2 id="character-appearance" className="eyebrow">
          Appearance
        </h2>
        <div className="card mt-3 space-y-5 p-card">
          <SwatchGroup
            legend="Skin tone"
            options={SKIN_TONES.map((id) => ({ id, label: SKIN_TONE_LABELS[id], colour: TONE_SWATCH[id] }))}
            value={look.skinTone}
            onChange={(skinTone) => setAppearance({ skinTone })}
          />
          <ChipGroup
            legend="Hair"
            options={HAIR_STYLES.map((id) => ({ id, label: HAIR_STYLE_LABELS[id] }))}
            value={look.hairStyle}
            onChange={(hairStyle) => setAppearance({ hairStyle })}
          />
          <SwatchGroup
            legend="Hair colour"
            options={HAIR_COLOURS.map((id) => ({ id, label: HAIR_COLOUR_LABELS[id], colour: HAIR_SWATCH[id] }))}
            value={look.hairColour}
            onChange={(hairColour) => setAppearance({ hairColour })}
          />
        </div>
        <p className="mt-3 text-body-sm leading-relaxed text-muted">{services.storageIsPersistent ? 'Saved on this device, and in your backups.' : 'Kept only while this tab is open.'}</p>
      </section>
    </FullPage>
  );
}

/** What unlocks a locked item and how far away it is. */
function HowToUnlock({ item, levelXp }: { item: Item; levelXp: number }) {
  const { statuses } = useAchievements();
  const { streak } = useHabit();
  const achievement = achievementFor(item);
  if (!achievement) {
    return (
      <span>
        Unlocks at {unlockLabel(item)}. {formatXp(xpToUnlock(item, levelXp))} XP to go, from any practice.
      </span>
    );
  }
  const status = statuses.find((a) => a.id === achievement.id);
  const progress = status && progressNow(status, streak.streak);
  return (
    <span>
      Unlocks with {unlockLabel(item)}. {achievement.hint}
      {progress && progress.current > 0 && ` ${progress.current} of ${progress.target} so far.`}
    </span>
  );
}

/** An item on its own, so each tile shows what is different about it; a background is shown behind the whole look. */
const tileLook = (look: CharacterLook, item: Item): CharacterLook =>
  withItem(item.kind === 'outfit' ? { ...look, accessory: null, backdrop: null } : item.kind === 'accessory' ? { ...look, backdrop: null } : look, item);

function ItemTile({
  item,
  look,
  unlocked,
  wearing,
  previewing,
  isNew,
  onChoose,
}: {
  item: Item;
  look: CharacterLook;
  unlocked: boolean;
  wearing: boolean;
  previewing: boolean;
  isNew: boolean;
  onChoose: () => void;
}) {
  const inUse = item.kind === 'backdrop' ? 'In use' : 'Wearing';
  const status = wearing ? inUse : !unlocked ? ('level' in item.unlock ? `Level ${item.unlock.level}` : 'Achievement') : isNew ? 'New' : 'Unlocked';
  const spoken = wearing
    ? inUse.toLowerCase()
    : unlocked
      ? isNew
        ? 'unlocked, new'
        : 'unlocked'
      : 'level' in item.unlock
        ? `locked, unlocks at ${unlockLabel(item)}`
        : `locked, unlocks with ${unlockLabel(item)}`;
  return (
    <button
      type="button"
      onClick={onChoose}
      aria-pressed={previewing}
      aria-label={`${item.name}, ${spoken}`}
      className={`relative flex h-full w-full flex-col items-center gap-1.5 rounded-2xl border px-1.5 pb-2.5 pt-3 text-center transition-[border-color,background-color] duration-200 ease-calm ${
        previewing ? 'border-sage-deep bg-sage-wash' : 'border-line bg-paper hover:border-line-strong'
      }`}
      data-item={item.id}
      data-item-state={wearing ? 'wearing' : unlocked ? 'unlocked' : 'locked'}
    >
      <span className="relative">
        <Character look={tileLook(look, item)} size={56} className={unlocked ? '' : 'opacity-70 grayscale-[0.5]'} />
        {!unlocked && (
          <span className="absolute -left-1.5 -top-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-line bg-paper text-muted" aria-hidden>
            <Lock size={16} strokeWidth={2.2} />
          </span>
        )}
        {wearing && (
          <span className="absolute -left-1.5 -top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-forest text-cream" aria-hidden>
            <Check size={16} strokeWidth={2.6} />
          </span>
        )}
      </span>
      <span className={`text-caption font-semibold leading-tight ${unlocked ? 'text-ink' : 'text-muted'}`}>{item.name}</span>
      <span
        className={`mt-auto inline-flex items-center gap-1 text-micro font-medium leading-none ${wearing || (isNew && unlocked) ? 'text-sage-deep' : 'text-muted'}`}
        aria-hidden
      >
        {status}
      </span>
    </button>
  );
}

interface GroupProps<T extends string> {
  legend: string;
  value: T;
  onChange: (value: T) => void;
}

/** Round colour swatches as a radio group: the name is spoken, and the chosen one has a ring and a tick. */
function SwatchGroup<T extends string>({ legend, options, value, onChange }: GroupProps<T> & { options: { id: T; label: string; colour: string }[] }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-body-sm font-semibold text-ink">
        {legend} <span className="font-normal text-muted">· {options.find((o) => o.id === value)?.label}</span>
      </legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map((o) => (
          <label key={o.id} className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full">
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="peer sr-only" aria-label={o.label} />
            <span
              className="h-8 w-8 rounded-full border border-[var(--color-avatar-edge)] ring-offset-2 ring-offset-paper transition-shadow duration-200 ease-calm peer-checked:ring-2 peer-checked:ring-sage-deep peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-forest"
              style={{ background: o.colour }}
              aria-hidden
            />
            {value === o.id && (
              <Check size={16} strokeWidth={3} className="absolute text-white drop-shadow-[0_0_1.5px_rgba(0,0,0,0.8)]" aria-hidden />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Text chips as a radio group. */
function ChipGroup<T extends string>({ legend, options, value, onChange }: GroupProps<T> & { options: { id: T; label: string }[] }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-body-sm font-semibold text-ink">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.id} className="cursor-pointer">
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="peer sr-only" />
            <span className="chip peer-checked:border-sage-deep peer-checked:bg-sage-wash peer-checked:font-semibold peer-checked:text-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
