import type { ReactNode } from 'react';
import type { OutfitId } from '../../domain/character';
import { EDGE } from './palette';

/** The garments, cut to the shared head and shoulders (see Character.tsx). */

const HOOD_BACK = 'M12.5 47 C12 24 20 9.6 32 9.6 C44 9.6 52 24 51.5 47 Z';
const HOOD_RIM = 'M21.2 36 C19.6 20 25 14.4 32 14.4 C39 14.4 44.4 20 42.8 36';

interface OutfitArt {
  /** Behind everything: a hood. Hides long hair and tucks the rest inside it. */
  hood?: { back: string; rim: string; rimColour: string };
  /** The garment's fill. */
  body: string;
  /** Cloth pattern, kept inside the garment. */
  pattern?: ReactNode;
  /** Details drawn over the garment (necklines, scarves, clasps). */
  details: ReactNode;
}

export const OUTFIT_ART: Record<OutfitId, OutfitArt> = {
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
  'harvest-coat': {
    body: '#c4863a',
    pattern: (
      <>
        <path d="M27 44 L37 44 L38.6 64 L25.4 64 Z" fill="#f0e3c6" />
        <path d="M15 64 C15.6 60 16.4 57 18 54.4 M49 64 C48.4 60 47.6 57 46 54.4" fill="none" stroke="#f4d58c" strokeWidth={1.2} strokeLinecap="round" />
        <path d="M18 54.6 l-2.6 -1.6 M17.2 57 l-2.8 -1.2 M16.4 59.6 l-2.8 -0.8 M18 54.6 l1.8 -2.4 M17.4 57.2 l2.6 -1.8 M16.6 59.8 l2.6 -1.4" stroke="#f4d58c" strokeWidth={1.7} strokeLinecap="round" />
        <path d="M46 54.6 l2.6 -1.6 M46.8 57 l2.8 -1.2 M47.6 59.6 l2.8 -0.8 M46 54.6 l-1.8 -2.4 M46.6 57.2 l-2.6 -1.8 M47.4 59.8 l-2.6 -1.4" stroke="#f4d58c" strokeWidth={1.7} strokeLinecap="round" />
      </>
    ),
    details: (
      <>
        <path d="M27 44.4 L23.4 46.4 L25 54 L27.4 51.6 Z" fill="#a0672a" {...EDGE} />
        <path d="M37 44.4 L40.6 46.4 L39 54 L36.6 51.6 Z" fill="#a0672a" {...EDGE} />
        <path d="M32 55 L32 55.1 M32 60 L32 60.1" stroke="#a0672a" strokeWidth={2} strokeLinecap="round" />
      </>
    ),
  },
  shepherd: {
    body: '#a9825a',
    pattern: <path d="M43.5 45 L20 64 L26.4 64 L47 47.6 Z" fill="#6d4a30" />,
    details: (
      <path
        d="M21.6 47.6 C19.8 45.6 21.4 42.6 24 43 C24.8 40.8 28 41 28.6 42.8 C30 41.8 34 41.8 35.4 42.8 C36 41 39.2 40.8 40 43 C42.6 42.6 44.2 45.6 42.4 47.6 C43 50.2 40.2 51.8 38.4 50.6 C37.2 52.8 34 52.8 32.8 51.2 C31 53 28 52.6 27 50.6 C24.4 51.8 21.2 50.2 21.6 47.6 Z"
        fill="#f3ead8"
        {...EDGE}
      />
    ),
  },
  gatekeeper: {
    body: '#3f6076',
    pattern: (
      <>
        <path d="M9 64 C9 55 13 49.8 19 47 L22 51.4 C17.6 53.6 15 58 15 64 Z" fill="#d3a64c" />
        <path d="M55 64 C55 55 51 49.8 45 47 L42 51.4 C46.4 53.6 49 58 49 64 Z" fill="#d3a64c" />
      </>
    ),
    details: (
      <>
        <path d="M25.6 45.4 L25.2 41.6 C29 44.8 35 44.8 38.8 41.6 L38.4 45.4 L32 50 Z" fill="#2d4657" {...EDGE} />
        <path d="M32 50 L32 64" stroke="#2d4657" strokeWidth={1.2} />
        <path d="M28.4 54 L28.4 54.1 M35.6 54 L35.6 54.1 M28.4 59.4 L28.4 59.5 M35.6 59.4 L35.6 59.5" stroke="#eec76a" strokeWidth={2.4} strokeLinecap="round" />
      </>
    ),
  },
  weaver: {
    body: '#96505f',
    pattern: (
      <>
        <path d="M8 52.6 L56 52.6 L56 58.8 L8 58.8 Z" fill="#f0e2c8" />
        <path d="M9 57.6 L13 53.8 L17 57.6 L21 53.8 L25 57.6 L29 53.8 L33 57.6 L37 53.8 L41 57.6 L45 53.8 L49 57.6 L53 53.8 L57 57.6" fill="none" stroke="#2f7675" strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M8 61.6 L56 61.6" stroke="#e0a548" strokeWidth={1.8} />
      </>
    ),
    details: <path d="M26.4 44.6 Q32 51.4 37.6 44.6" fill="none" stroke="#e0a548" strokeWidth={2} strokeLinecap="round" />,
  },
  scribe: {
    body: '#efe5cf',
    details: (
      <>
        <path d="M27.6 49 L36.4 49 M27.8 53 L36.2 53 M28 57 L34.6 57" stroke="#b9a98a" strokeWidth={1.2} strokeLinecap="round" />
        <path d="M9 64 C9 52.5 17 45.6 27 44.5 L25.4 64 Z" fill="#454a72" {...EDGE} />
        <path d="M55 64 C55 52.5 47 45.6 37 44.5 L38.6 64 Z" fill="#454a72" {...EDGE} />
        <path d="M26.2 46 L24.4 64 M37.8 46 L39.6 64" stroke="#d9b04f" strokeWidth={1.7} />
        <path d="M24.6 44.8 C28.6 47 35.4 47 39.4 44.8" fill="none" stroke="#d9b04f" strokeWidth={2.2} strokeLinecap="round" />
      </>
    ),
  },
  vinedresser: {
    body: '#66824e',
    pattern: (
      <>
        <path d="M27 44 L37 44 L32 57 Z" fill="#efe4c9" />
        <path d="M13 64 C13 57 17.6 55.6 20 51" fill="none" stroke="#3f5a30" strokeWidth={1.4} strokeLinecap="round" />
        <path d="M20.4 51.6 C16.6 52.2 15.4 49.4 16.4 47.8 C19 47.4 21 49 20.4 51.6 Z" fill="#a9c27a" />
        <g fill="#7a4a7e">
          <circle cx={18.4} cy={56} r={2} />
          <circle cx={22} cy={56} r={2} />
          <circle cx={20.2} cy={59} r={2} />
          <circle cx={20.2} cy={53.4} r={1.6} />
        </g>
      </>
    ),
    details: (
      <>
        <path d="M27 44.5 L32 57 L29.6 58.4 L23.6 46.2 Z" fill="#4c663a" {...EDGE} />
        <path d="M37 44.5 L32 57 L34.4 58.4 L40.4 46.2 Z" fill="#4c663a" {...EDGE} />
        <circle cx={32} cy={60.4} r={1.3} fill="#e0b85c" />
      </>
    ),
  },
  'night-watch': {
    hood: { back: HOOD_BACK, rim: HOOD_RIM, rimColour: '#2f3a63' },
    body: '#46548a',
    pattern: (
      <>
        <path d="M32 47 L27.4 64 L36.6 64 Z" fill="#2f3a63" />
        <path d="M16 57 L16 57.1 M21.6 61 L21.6 61.1 M45 60.6 L45 60.7 M49.4 57 L49.4 57.1 M41.6 54.6 L41.6 54.7 M22.4 54 L22.4 54.1" stroke="#dfe6fa" strokeWidth={1.7} strokeLinecap="round" />
      </>
    ),
    details: <path d="M32 43.8 L33.5 46.9 L36.9 47.3 L34.4 49.6 L35.1 53 L32 51.3 L28.9 53 L29.6 49.6 L27.1 47.3 L30.5 46.9 Z" fill="#f2c85b" {...EDGE} strokeWidth={0.9} />,
  },
  seasons: {
    body: '#f0e6cf',
    pattern: (
      <>
        <path d="M8 40 L20.4 40 L20.4 66 L8 66 Z" fill="#7fa662" />
        <path d="M20.4 40 L32 40 L32 66 L20.4 66 Z" fill="#edbd4e" />
        <path d="M32 40 L43.6 40 L43.6 66 L32 66 Z" fill="#bf5f3a" />
        <path d="M43.6 40 L56 40 L56 66 L43.6 66 Z" fill="#6f9dbb" />
        <path d="M20.4 44 L20.4 66 M43.6 44 L43.6 66" stroke="#f6ecd4" strokeWidth={1.4} />
        <path d="M13.6 61.4 C13.6 58.4 15 56.8 17.6 56.4 C17.8 59.4 16.4 61.2 13.6 61.4 Z" fill="#dbe9bd" />
        <circle cx={26} cy={58.4} r={2.3} fill="#fbeab4" />
        <path d="M38 55.8 C40.2 57.4 40.2 60 38 61.6 C35.8 60 35.8 57.4 38 55.8 Z" fill="#f2b277" />
        <path d="M49 56.4 L49 61.6 M46.8 57.7 L51.2 60.3 M46.8 60.3 L51.2 57.7" stroke="#f3f8fb" strokeWidth={1.2} strokeLinecap="round" />
      </>
    ),
    details: (
      <>
        <path d="M25.8 44.4 L32 53.6 L38.2 44.4 Z" fill="#f0e6cf" />
        <path d="M25.4 44.4 L32 54.4 L38.6 44.4" fill="none" stroke="#a87b2c" strokeWidth={2} strokeLinejoin="round" />
        <path d="M32 54.4 L32 64" stroke="#a87b2c" strokeWidth={1.8} />
      </>
    ),
  },
  peacemaker: {
    body: '#e4e0d0',
    pattern: (
      <>
        <path d="M15 43 L25 43 L52 66 L40 66 Z" fill="#5f8465" />
        <path d="M22.4 48.4 L43 65.6" stroke="#dfe8c9" strokeWidth={1.1} />
        <path d="M27 52.2 C27 49.4 29 48.4 31 48.8 C31.2 51 29.6 52.6 27 52.2 Z M31.4 56 C28.8 56.8 27.2 55.6 26.8 53.6 M35 59 C35 56.2 37 55.2 39 55.6 C39.2 57.8 37.6 59.4 35 59 Z" fill="#dfe8c9" />
        <path d="M30.6 55.4 C28.6 57.4 30 59.4 32 59.8 C33.4 58.2 32.8 56 30.6 55.4 Z" fill="#dfe8c9" />
      </>
    ),
    details: <path d="M26.8 44.6 Q32 50.4 37.2 44.6" fill="none" stroke="#a9a38b" strokeWidth={1.6} strokeLinecap="round" />,
  },
  maker: {
    body: '#8ea9b6',
    details: (
      <>
        <path d="M27.4 44.6 L32 49.4 L36.6 44.6" fill="none" stroke="#6b8896" strokeWidth={1.6} strokeLinejoin="round" />
        <path d="M23.6 53 L24.8 45 M40.4 53 L39.2 45" stroke="#6d452b" strokeWidth={2.4} />
        <path d="M22.4 52.4 L41.6 52.4 L44.6 64 L19.4 64 Z" fill="#9a6440" {...EDGE} />
        <path d="M27 57 L37 57 L37 64 L27 64 Z" fill="#7d4e30" />
        <path d="M27 57 L37 57" stroke="#e2bd84" strokeWidth={1.2} strokeDasharray="1.6 1.2" />
        <path d="M34.4 58.6 L34.4 53.4" stroke="#e8d9b5" strokeWidth={1.8} strokeLinecap="round" />
      </>
    ),
  },
  pilgrim: {
    body: '#e6d8ba',
    details: (
      <>
        <path d="M9 64 C9 52.5 17 45.6 27 44.5 L30.4 64 Z" fill="#7d8465" {...EDGE} />
        <path d="M55 64 C55 52.5 47 45.6 37 44.5 L33.6 64 Z" fill="#7d8465" {...EDGE} />
        <path d="M9.6 60.4 C16 58.6 24 59 29.8 60.8 L30.4 64 L9 64 Z M54.4 60.4 C48 58.6 40 59 34.2 60.8 L33.6 64 L55 64 Z" fill="#c9b48a" />
        <path d="M42.6 52 L47.4 51 L48.4 55.6 L43.6 56.6 Z" fill="#a8744e" stroke="#e6d8ba" strokeWidth={0.9} strokeDasharray="1.2 1" />
        <path d="M23.6 44.8 C28 47 36 47 40.4 44.8" fill="none" stroke="#5f6549" strokeWidth={2.4} strokeLinecap="round" />
        <path d="M32 52.8 C28.4 51.4 27.4 48.4 29 46.6 C30.2 45.4 33.8 45.4 35 46.6 C36.6 48.4 35.6 51.4 32 52.8 Z" fill="#f4e7d0" {...EDGE} strokeWidth={0.9} />
        <path d="M32 51.6 L32 47 M31 51 L29.8 47.8 M33 51 L34.2 47.8" stroke="#c08f63" strokeWidth={0.8} strokeLinecap="round" />
      </>
    ),
  },
  sunrise: {
    body: '#f0a35c',
    pattern: (
      <>
        <path d="M8 40 L56 40 L56 49 L8 49 Z" fill="#d9738a" />
        <path d="M8 49 L56 49 L56 54 L8 54 Z" fill="#e78a68" />
        <path d="M32 63 L12 53 M32 63 L19.6 49.4 M32 63 L44.4 49.4 M32 63 L52 53 M32 63 L32 50" stroke="#fce3a6" strokeWidth={1.8} strokeLinecap="round" />
        <circle cx={32} cy={65} r={8.4} fill="#fbd36b" />
      </>
    ),
    details: <path d="M26.4 44.6 Q32 51 37.6 44.6" fill="none" stroke="#fce3a6" strokeWidth={2.2} strokeLinecap="round" />,
  },
};
