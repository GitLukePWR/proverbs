import { Check, Lock, Sparkles } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Character } from '../components/character/Character';
import { FullPage } from '../components/FullPage';
import { PROFILE_CHARACTER_ID } from '../components/ProfileButton';
import {
  HAIR_COLOUR_LABELS,
  HAIR_COLOURS,
  HAIR_STYLE_LABELS,
  HAIR_STYLES,
  isUnlocked,
  type Outfit,
  outfitById,
  type OutfitId,
  OUTFITS,
  SKIN_TONE_LABELS,
  SKIN_TONES,
  unlockLabel,
  xpToUnlock,
} from '../domain/character';
import { useCharacter } from '../hooks/useCharacter';
import { services } from '../app/services';

/* Swatch colours for the appearance choices: the same as the drawing's. */
const TONE_SWATCH = { 'tone-1': '#f4d8c2', 'tone-2': '#e2b38e', 'tone-3': '#c58a60', 'tone-4': '#8f5d3e', 'tone-5': '#5d3a27' } as const;
const HAIR_SWATCH = { black: '#272120', brown: '#5b3826', auburn: '#91462a', blonde: '#d4a65e', grey: '#aaa59c' } as const;

/**
 * Your character (Profile › Your character), a full page. One preview at
 * the top shows whichever outfit you last chose below: wear it if it is
 * unlocked, or see what unlocks it if not. Under the outfits, the figure
 * itself (skin tone, hair), which changes as soon as you choose.
 */
export function CharacterScreen() {
  const { look, level, totalXp, fresh, wear, setAppearance, markSeen } = useCharacter();
  // "New" is what was new when the screen opened: looking marks it seen, but the marks stay for this visit.
  const [newIds] = useState(() => new Set(fresh.map((o) => o.id)));
  const [previewId, setPreviewId] = useState<OutfitId>(look.outfit);
  const [announcement, setAnnouncement] = useState('');
  const previewRef = useRef<HTMLElement>(null);

  useEffect(() => markSeen(), [markSeen]);

  const preview = outfitById(previewId);
  const unlocked = isUnlocked(preview, level);
  const wearing = previewId === look.outfit;
  const unlockedCount = OUTFITS.filter((o) => isUnlocked(o, level)).length;

  const choose = (outfit: Outfit) => {
    setPreviewId(outfit.id);
    // On a phone the preview can be above the fold once you've scrolled to the outfits.
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    previewRef.current?.scrollIntoView?.({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };

  const wearPreview = () => {
    if (wear(previewId)) setAnnouncement(`Now wearing the ${preview.name}.`);
  };

  return (
    <FullPage fallback="/profile" returnFocus={PROFILE_CHARACTER_ID}>
      <h1 className="font-serif text-display leading-tight tracking-[-0.015em] text-forest md:text-display-lg">Your character</h1>
      <p className="mt-1.5 max-w-prose text-ui leading-relaxed text-muted">
        New outfits unlock as your level grows. Wear any you’ve unlocked, as often as you like. It changes nothing else.
      </p>

      <section
        ref={previewRef}
        aria-labelledby="character-preview-name"
        className="card mt-6 flex scroll-mt-24 items-center gap-5 px-5 py-5 md:gap-7 md:px-7 md:py-6"
        data-character-preview={previewId}
      >
        <div key={`${previewId}-${look.outfit === previewId}`} className={`shrink-0 ${wearing ? 'animate-pop' : ''}`}>
          <Character
            look={{ ...look, outfit: previewId }}
            size={112}
            className={`md:h-[8.5rem] md:w-[8.5rem] ${unlocked ? '' : 'opacity-60'}`}
            label={`Your character in the ${preview.name}${unlocked ? '' : ', a preview'}`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <h2 id="character-preview-name" className="font-serif text-title leading-snug text-forest">
            {preview.name}
          </h2>
          <p className="mt-1 text-body-sm leading-snug text-muted">{preview.note}</p>
          <div className="mt-3">
            {wearing ? (
              <p className="inline-flex min-h-11 items-center gap-1.5 text-body-sm font-semibold text-sage-deep" data-character-status="wearing">
                <Check size={16} aria-hidden /> Wearing now
              </p>
            ) : unlocked ? (
              <button type="button" className="btn-primary" onClick={wearPreview} data-character-wear>
                Wear this
              </button>
            ) : (
              <p className="flex items-start gap-1.5 text-body-sm leading-snug text-ink" data-character-status="locked">
                <Lock size={16} className="mt-0.5 shrink-0 text-muted" aria-hidden />
                <span>
                  Unlocks at {unlockLabel(preview)}. {xpToUnlock(preview, totalXp)} XP to go, from any practice.
                </span>
              </p>
            )}
          </div>
        </div>
      </section>
      <p aria-live="polite" className="sr-only" data-testid="character-announcement">
        {announcement}
      </p>

      <section aria-labelledby="character-outfits" className="mt-8">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="character-outfits" className="eyebrow">
            Outfits
          </h2>
          <p className="text-body-sm text-muted">
            {unlockedCount} of {OUTFITS.length} unlocked
          </p>
        </div>
        <ul className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:gap-3">
          {OUTFITS.map((outfit) => (
            <li key={outfit.id}>
              <OutfitTile
                outfit={outfit}
                look={look}
                unlocked={isUnlocked(outfit, level)}
                wearing={outfit.id === look.outfit}
                previewing={outfit.id === previewId}
                isNew={newIds.has(outfit.id)}
                onChoose={() => choose(outfit)}
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="character-appearance" className="mt-9">
        <h2 id="character-appearance" className="eyebrow">
          Appearance
        </h2>
        <div className="card mt-3 space-y-5 px-5 py-5 md:px-6">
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
        <p className="mt-3 px-1 text-body-sm leading-relaxed text-muted">{services.storageIsPersistent ? 'Saved on this device, and in your backups.' : 'Kept only while this tab is open.'}</p>
      </section>
    </FullPage>
  );
}

function OutfitTile({
  outfit,
  look,
  unlocked,
  wearing,
  previewing,
  isNew,
  onChoose,
}: {
  outfit: Outfit;
  look: ReturnType<typeof useCharacter>['look'];
  unlocked: boolean;
  wearing: boolean;
  previewing: boolean;
  isNew: boolean;
  onChoose: () => void;
}) {
  const status = wearing ? 'Wearing' : !unlocked ? `Level ${outfit.level}` : isNew ? 'New' : 'Unlocked';
  const spoken = wearing ? 'wearing' : unlocked ? (isNew ? 'unlocked, new' : 'unlocked') : `locked, unlocks at ${unlockLabel(outfit)}`;
  return (
    <button
      type="button"
      onClick={onChoose}
      aria-pressed={previewing}
      aria-label={`${outfit.name}, ${spoken}`}
      className={`relative flex w-full flex-col items-center gap-1.5 rounded-2xl border px-1.5 pb-2.5 pt-3 text-center transition-[border-color,background-color] duration-200 ease-calm ${
        previewing ? 'border-sage-deep bg-sage-wash' : 'border-line bg-paper hover:border-line-strong'
      }`}
      data-outfit={outfit.id}
      data-outfit-state={wearing ? 'wearing' : unlocked ? 'unlocked' : 'locked'}
    >
      <span className="relative">
        <Character look={{ ...look, outfit: outfit.id }} size={56} className={unlocked ? '' : 'opacity-70 grayscale-[0.5]'} />
        {!unlocked && (
          <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-line bg-paper text-muted" aria-hidden>
            <Lock size={16} strokeWidth={2.2} />
          </span>
        )}
        {wearing && (
          <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-forest text-cream" aria-hidden>
            <Check size={16} strokeWidth={2.6} />
          </span>
        )}
      </span>
      <span className={`text-caption font-semibold leading-tight ${unlocked ? 'text-ink' : 'text-muted'}`}>{outfit.name}</span>
      <span
        className={`inline-flex items-center gap-1 text-micro font-medium leading-none ${wearing ? 'text-sage-deep' : isNew && unlocked ? 'text-clay' : 'text-muted'}`}
        aria-hidden
      >
        {isNew && unlocked && !wearing && <Sparkles size={16} aria-hidden />}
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
