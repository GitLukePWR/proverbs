import { memo, useId, type ReactNode } from 'react';
import type { CharacterLook, HairColour, HairStyle, SkinTone } from '../../domain/character';
import { ACCESSORY_ART } from './accessories';
import { BACKDROP_ART } from './backdrops';
import { OUTFIT_ART } from './outfits';
import { EDGE } from './palette';

/*
 * The character, drawn as one small inline SVG in layers: the disc it sits
 * on (or a background), the outfit's back (a hood), long hair, neck, the
 * garment, the head and face, the hair, the hood's rim, the outfit's
 * details, then an accessory. Every outfit
 * draws on the same head and shoulders, so the figure never changes shape:
 * only what it wears does.
 *
 * Illustration colours live here, not in the UI tokens: like a printed
 * badge, an outfit keeps its own colours in both themes. Its garments are
 * mid-tones, readable on the light disc and the dark one. What does follow
 * the theme is the disc (--color-avatar) and the fine outline around the
 * figure (--color-avatar-edge), so it never sinks into either background.
 *
 * Drawn on a 64-unit grid; legible from the 28px profile button upwards.
 */

const SKIN: Record<SkinTone, string> = {
  'tone-1': '#f4d8c2',
  'tone-2': '#e2b38e',
  'tone-3': '#c58a60',
  'tone-4': '#8f5d3e',
  'tone-5': '#5d3a27',
};

const HAIR: Record<HairColour, string> = {
  black: '#272120',
  brown: '#5b3826',
  auburn: '#91462a',
  blonde: '#d4a65e',
  grey: '#aaa59c',
};

const FEATURE = '#2a201b';

/** The head and shoulders every outfit is cut to. */
const TORSO = 'M9 64 C9 52.5 17 45.6 27 44.5 L37 44.5 C47 45.6 55 52.5 55 64 Z';
/** A hood pushed back, behind the neck, so what is worn on the head shows. */
const HOOD_DOWN = 'M17.4 47 C15.6 38.4 23 34.6 32 34.6 C41 34.6 48.4 38.4 46.6 47 Z';

const HAIR_BACK = 'M21 24 C21 15 26 12.4 32 12.4 C38 12.4 43 15 43 24 L44.6 41.2 C40 43.6 24 43.6 19.4 41.2 Z';

function hairFront(style: HairStyle, fill: string): ReactNode {
  switch (style) {
    case 'short':
      return <path d="M21.4 27.4 C20.4 18.4 25 13.8 32 13.8 C39 13.8 43.6 18.4 42.6 27.4 C41.4 22.8 38.8 20.6 35 20.2 C31.4 22 26.4 22.2 21.4 27.4 Z" fill={fill} {...EDGE} />;
    case 'long':
      return <path d="M21.4 31 C19.8 18 25 13.8 32 13.8 C39 13.8 44.2 18 42.6 31 C41.6 24.4 38 20.6 32 19.6 C26 20.6 22.4 24.4 21.4 31 Z" fill={fill} {...EDGE} />;
    case 'curly':
      return (
        <g fill={fill} {...EDGE}>
          <path d="M20.6 27.6 C18.6 24 19.6 19.8 23 18.4 C23.6 14.6 27.6 12.2 31 13.2 C34.4 11.6 38.8 13.4 40 16.8 C43.6 17.6 45.2 21.8 43.4 25.4 C44 26.4 43.6 27.6 43.2 28 C41.8 24.6 39 22.2 35.4 21.4 C33 22.8 28.6 22.8 26.2 21.6 C23.4 22.6 21.6 24.8 20.6 27.6 Z" />
        </g>
      );
    case 'bun':
      return (
        <>
          <circle cx={32} cy={12} r={4.6} fill={fill} {...EDGE} />
          <path d="M21.6 26.4 C21 18 25.6 14.4 32 14.4 C38.4 14.4 43 18 42.4 26.4 C40 21.6 36.6 19.8 32 19.8 C27.4 19.8 24 21.6 21.6 26.4 Z" fill={fill} {...EDGE} />
        </>
      );
    case 'cropped':
      return <path d="M22 24.6 C22.4 18.2 26.4 15.6 32 15.6 C37.6 15.6 41.6 18.2 42 24.6 C39.2 21.2 35.6 20.2 32 20.2 C28.4 20.2 24.8 21.2 22 24.6 Z" fill={fill} opacity={0.92} />;
  }
}

interface CharacterProps {
  look: CharacterLook;
  /** Rendered size in CSS pixels. */
  size: number;
  /** An accessible name; without one the drawing is decorative (hidden from assistive technology). */
  label?: string;
  className?: string;
}

/** The user's character, wearing the given look. Draw it with a look that has passed `lookFor`. */
export const Character = memo(function Character({ look, size, label, className }: CharacterProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const art = OUTFIT_ART[look.outfit];
  const accessory = look.accessory && ACCESSORY_ART[look.accessory];
  const hood = accessory?.on === 'head' ? undefined : art.hood;
  // A bun sits where a hood or a hat does.
  const hairStyle = look.hairStyle === 'bun' && (hood || accessory?.covers) ? 'short' : look.hairStyle;
  const skin = SKIN[look.skinTone];
  const hair = HAIR[look.hairColour];
  const disc = `${id}-disc`;
  const inHood = `${id}-hood`;
  const garment = `${id}-garment`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      data-character={look.outfit}
      data-accessory={look.accessory ?? undefined}
      data-backdrop={look.backdrop ?? undefined}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <defs>
        <clipPath id={disc}>
          <circle cx={32} cy={32} r={32} />
        </clipPath>
        {hood && (
          <clipPath id={inHood}>
            <ellipse cx={32} cy={27.5} rx={10.4} ry={12.6} />
          </clipPath>
        )}
        {art.pattern && (
          <clipPath id={garment}>
            <path d={TORSO} />
          </clipPath>
        )}
      </defs>
      <circle cx={32} cy={32} r={32} fill="var(--color-avatar)" />
      <g clipPath={`url(#${disc})`}>
        {look.backdrop && BACKDROP_ART[look.backdrop]}
        {/* Scaled up from the bottom edge so the face reads at the button's size. */}
        <g transform="translate(32 64) scale(1.16) translate(-32 -64)">
          <g transform="translate(0 1.8)">
            {art.hood && <path d={hood ? hood.back : HOOD_DOWN} fill={art.body} {...EDGE} />}
            {!hood && hairStyle === 'long' && <path d={HAIR_BACK} fill={hair} {...EDGE} />}
            <path d="M27.4 33 L36.6 33 L36.6 44 L27.4 44 Z" fill={skin} />
            <path d="M27.4 38.6 C30 40.6 34 40.6 36.6 38.6 L36.6 41 C34 42.4 30 42.4 27.4 41 Z" fill="#000" opacity={0.1} />
          </g>
          <path d={TORSO} fill={art.body} {...EDGE} />
          {art.pattern && (
            <>
              <g clipPath={`url(#${garment})`}>{art.pattern}</g>
              <path d={TORSO} fill="none" {...EDGE} />
            </>
          )}
          <g transform="translate(0 1.8)">
            <ellipse cx={32} cy={27} rx={10} ry={11} fill={skin} {...EDGE} />
            <circle cx={28.2} cy={27.6} r={1.35} fill={FEATURE} />
            <circle cx={35.8} cy={27.6} r={1.35} fill={FEATURE} />
            <path d="M29.3 32 Q32 34 34.7 32" fill="none" stroke={FEATURE} strokeWidth={1.3} strokeLinecap="round" />
            <circle cx={25.8} cy={31.2} r={1.8} fill="#e0806b" opacity={0.22} />
            <circle cx={38.2} cy={31.2} r={1.8} fill="#e0806b" opacity={0.22} />
            {hood ? <g clipPath={`url(#${inHood})`}>{hairFront(hairStyle, hair)}</g> : hairFront(hairStyle, hair)}
            {accessory && accessory.on !== 'body' && accessory.art}
            {hood && <path d={hood.rim} fill="none" stroke={hood.rimColour} strokeWidth={3} strokeLinecap="round" />}
          </g>
          {art.details}
          {accessory?.on === 'body' && accessory.art}
        </g>
      </g>
      <circle cx={32} cy={32} r={31.4} fill="none" stroke="var(--color-avatar-edge)" strokeOpacity={0.18} strokeWidth={1.2} />
    </svg>
  );
});
