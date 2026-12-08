import { memo, useId, type ReactNode } from 'react';
import type { CharacterLook, HairColour, HairStyle, OutfitId, SkinTone } from '../../domain/character';

/*
 * The character, drawn as one small inline SVG in layers: the disc it sits
 * on, the outfit's back (a hood), long hair, neck, the garment, the head and
 * face, the hair, the hood's rim, then the outfit's details. Every outfit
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
const EDGE = { stroke: 'var(--color-avatar-edge)', strokeWidth: 1.2, strokeLinejoin: 'round' as const };

/** The head and shoulders every outfit is cut to. */
const TORSO = 'M9 64 C9 52.5 17 45.6 27 44.5 L37 44.5 C47 45.6 55 52.5 55 64 Z';
const HOOD_BACK = 'M12.5 47 C12 24 20 9.6 32 9.6 C44 9.6 52 24 51.5 47 Z';
const HOOD_RIM = 'M21.2 36 C19.6 20 25 14.4 32 14.4 C39 14.4 44.4 20 42.8 36';

interface OutfitArt {
  /** Behind everything: a hood. Hides long hair and tucks the rest inside it. */
  hood?: { back: string; rim: string; rimColour: string };
  /** The garment's fill. */
  body: string;
  /** Details drawn over the garment (necklines, scarves, clasps). */
  details: ReactNode;
}

const ART: Record<OutfitId, OutfitArt> = {
  linen: {
    body: '#a7b68c',
    details: (
      <>
        <path d="M27 44.6 L32 50.5 L37 44.6" fill="none" stroke="#6f7f58" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M22 54 L22.6 64 M42 54 L41.4 64" stroke="#8c9c72" strokeWidth={1.1} strokeLinecap="round" />
      </>
    ),
  },
  scarf: {
    body: '#a7b68c',
    details: (
      <>
        <path d="M24 42.6 C27 47 37 47 40 42.6 L41.2 45.8 C37.6 50.4 26.4 50.4 22.8 45.8 Z" fill="#d68f45" {...EDGE} />
        <path d="M33.6 47.6 L37.4 59 L33 59.8 L31.4 48.2 Z" fill="#bf7633" {...EDGE} />
        <path d="M26 45.6 C29.5 47.6 34.5 47.6 38 45.6" fill="none" stroke="#b66f2e" strokeWidth={1} strokeLinecap="round" />
      </>
    ),
  },
  cloak: {
    body: '#d9ccb0',
    details: (
      <>
        <path d="M9 64 C9 52.5 17 45.6 27 44.5 L30 64 Z" fill="#8a6246" {...EDGE} />
        <path d="M55 64 C55 52.5 47 45.6 37 44.5 L34 64 Z" fill="#8a6246" {...EDGE} />
        <path d="M23.5 44.4 C28 42.4 36 42.4 40.5 44.4 L39.4 47.6 C35.4 46.2 28.6 46.2 24.6 47.6 Z" fill="#6c4b34" {...EDGE} />
        <circle cx={32} cy={48.2} r={2.3} fill="#e3b553" {...EDGE} />
      </>
    ),
  },
  shawl: {
    body: '#b8674b',
    details: (
      <>
        <path d="M10 61 C11 50.5 19 45.2 27 44.4 C29.5 50 34.5 50 37 44.4 C45 45.2 53 50.5 54 61 C46 55.6 40 54.6 32 58 C24 54.6 18 55.6 10 61 Z" fill="#dcbd80" {...EDGE} />
        <path d="M12.6 58.6 C19 54.4 25 54 32 56.4 C39 54 45 54.4 51.4 58.6" fill="none" stroke="#a5843f" strokeWidth={1.1} strokeDasharray="1.6 1.7" strokeLinecap="round" />
      </>
    ),
  },
  robe: {
    body: '#4f6494',
    details: (
      <>
        <path d="M27.4 44.6 L32 52 L36.6 44.6 Z" fill="#33456f" />
        <path d="M25.8 44.4 L32 54.2 L38.2 44.4" fill="none" stroke="#efe6d1" strokeWidth={2.6} strokeLinejoin="round" />
        <path d="M18 64 L19.6 55 M46 64 L44.4 55" stroke="#3d5080" strokeWidth={1.2} strokeLinecap="round" />
      </>
    ),
  },
  hood: {
    hood: { back: HOOD_BACK, rim: HOOD_RIM, rimColour: '#365a49' },
    body: '#4a7560',
    details: (
      <>
        <path d="M27.6 44.6 L32 51 L36.4 44.6 Z" fill="#d9ccb0" />
        <path d="M27.4 44.4 L32 51.4 L36.6 44.4" fill="none" stroke="#365a49" strokeWidth={1.5} strokeLinejoin="round" />
        <rect x={30.2} y={52.4} width={3.6} height={1.8} rx={0.9} fill="#c9a46a" {...EDGE} strokeWidth={0.8} />
      </>
    ),
  },
  mantle: {
    body: '#7b506d',
    details: (
      <>
        <path d="M27 44.6 Q32 49 37 44.6 Z" fill="#5c3a52" />
        <path d="M25.2 44.6 L28.8 44.8 L29.4 64 L24.6 64 Z" fill="#d9ad54" {...EDGE} />
        <path d="M38.8 44.6 L35.2 44.8 L34.6 64 L39.4 64 Z" fill="#d9ad54" {...EDGE} />
        <path d="M27 52 L27 52.1 M27.1 57 L27.1 57.1 M37 52 L37 52.1 M36.9 57 L36.9 57.1" stroke="#9c7428" strokeWidth={1.6} strokeLinecap="round" />
      </>
    ),
  },
  lamplight: {
    body: '#ebe1ca',
    details: (
      <>
        <path d="M26.6 44.6 L32 53 L37.4 44.6" fill="none" stroke="#d1a03e" strokeWidth={1.7} strokeLinejoin="round" />
        <path d="M19 48.5 L45 64.5" stroke="#d1a03e" strokeWidth={2.6} strokeLinecap="round" />
        <circle cx={43} cy={52} r={4.4} fill="#f6c95c" opacity={0.35} />
        <circle cx={43} cy={52} r={2.1} fill="#f2b33d" {...EDGE} strokeWidth={0.8} />
      </>
    ),
  },
};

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
  const art = ART[look.outfit];
  const skin = SKIN[look.skinTone];
  const hair = HAIR[look.hairColour];
  const disc = `${id}-disc`;
  const inHood = `${id}-hood`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      data-character={look.outfit}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <defs>
        <clipPath id={disc}>
          <circle cx={32} cy={32} r={32} />
        </clipPath>
        <clipPath id={inHood}>
          <ellipse cx={32} cy={27.5} rx={10.4} ry={12.6} />
        </clipPath>
      </defs>
      <circle cx={32} cy={32} r={32} fill="var(--color-avatar)" />
      <g clipPath={`url(#${disc})`}>
        {/* Scaled up from the bottom edge so the face reads at the button's size. */}
        <g transform="translate(32 64) scale(1.16) translate(-32 -64)">
          <g transform="translate(0 1.8)">
            {art.hood && <path d={art.hood.back} fill={art.body} {...EDGE} />}
            {!art.hood && look.hairStyle === 'long' && <path d={HAIR_BACK} fill={hair} {...EDGE} />}
            <path d="M27.4 33 L36.6 33 L36.6 44 L27.4 44 Z" fill={skin} />
            <path d="M27.4 38.6 C30 40.6 34 40.6 36.6 38.6 L36.6 41 C34 42.4 30 42.4 27.4 41 Z" fill="#000" opacity={0.1} />
          </g>
          <path d={TORSO} fill={art.body} {...EDGE} />
          <g transform="translate(0 1.8)">
            <ellipse cx={32} cy={27} rx={10} ry={11} fill={skin} {...EDGE} />
            <circle cx={28.2} cy={27.6} r={1.35} fill={FEATURE} />
            <circle cx={35.8} cy={27.6} r={1.35} fill={FEATURE} />
            <path d="M29.3 32 Q32 34 34.7 32" fill="none" stroke={FEATURE} strokeWidth={1.3} strokeLinecap="round" />
            <circle cx={25.8} cy={31.2} r={1.8} fill="#e0806b" opacity={0.22} />
            <circle cx={38.2} cy={31.2} r={1.8} fill="#e0806b" opacity={0.22} />
            {art.hood ? <g clipPath={`url(#${inHood})`}>{hairFront(look.hairStyle === 'bun' ? 'short' : look.hairStyle, hair)}</g> : hairFront(look.hairStyle, hair)}
            {art.hood && <path d={art.hood.rim} fill="none" stroke={art.hood.rimColour} strokeWidth={3} strokeLinecap="round" />}
          </g>
          {art.details}
        </g>
      </g>
      <circle cx={32} cy={32} r={31.4} fill="none" stroke="var(--color-avatar-edge)" strokeOpacity={0.18} strokeWidth={1.2} />
    </svg>
  );
});
