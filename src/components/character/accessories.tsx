import type { ReactNode } from 'react';
import type { AccessoryId } from '../../domain/character';
import { EDGE } from './palette';

interface AccessoryArt {
  /**
   * `face`: over the face. `head`: worn on the head or ears,
   * so a hood is lowered to show it. `body`: over the garment.
   */
  on: 'face' | 'head' | 'body';
  /** A hat that covers the top of the head: hair piled above it is tucked in. */
  covers?: true;
  art: ReactNode;
}

const FINE = { ...EDGE, strokeWidth: 0.9 };
/** Two round lenses, the bridge and the arms. */
const SPECTACLES = 'M23.8 27.6 a3.8 3.8 0 1 0 7.6 0 a3.8 3.8 0 1 0 -7.6 0 M32.6 27.6 a3.8 3.8 0 1 0 7.6 0 a3.8 3.8 0 1 0 -7.6 0 M31.4 27.2 Q32 26.4 32.6 27.2 M23.8 27 L22.2 26.2 M40.2 27 L41.8 26.2';
/** A pointed leaf from the origin, 5.4 long, pointing up. */
const LEAF = 'M0 0 C-2.5 -1.6 -2.2 -4.2 0 -5.6 C2.2 -4.2 2.5 -1.6 0 0 Z';

const Leaf = ({ x, y, turn, fill, scale = 1 }: { x: number; y: number; turn: number; fill: string; scale?: number }) => (
  <path d={LEAF} transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`} fill={fill} {...FINE} />
);

const Flower = ({ x, y, fill, r = 1.5 }: { x: number; y: number; fill: string; r?: number }) => (
  <g>
    <g fill={fill} {...FINE} strokeWidth={0.7}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={x + 1.6 * Math.sin((a * Math.PI) / 180)} cy={y - 1.6 * Math.cos((a * Math.PI) / 180)} r={r} />
      ))}
    </g>
    <circle cx={x} cy={y} r={1.2} fill="#f6cf62" />
  </g>
);

/** Head pieces are drawn in the head's own position; the rest in the figure's. */
export const ACCESSORY_ART: Record<AccessoryId, AccessoryArt> = {
  spectacles: {
    on: 'face',
    art: (
      <>
        <path d={SPECTACLES} fill="none" stroke="var(--color-avatar-edge)" strokeWidth={1.9} strokeLinecap="round" />
        <path d={SPECTACLES} fill="none" stroke="#dca640" strokeWidth={1.1} strokeLinecap="round" />
      </>
    ),
  },
  headband: {
    on: 'head',
    art: (
      <>
        <path d="M21.5 24.6 C25 20.8 39 20.8 42.5 24.6 L42.7 20.4 C39 16.6 25 16.6 21.3 20.4 Z" fill="#b8503c" {...EDGE} />
        <path d="M22.6 22.4 C26 19 38 19 41.4 22.4" fill="none" stroke="#f3e2bd" strokeWidth={1.7} strokeDasharray="2 1.7" />
      </>
    ),
  },
  'olive-sprig': {
    on: 'head',
    art: (
      <>
        <path d="M41.6 29 C43 24.6 43 20 40.6 15" fill="none" stroke="#5c6b3a" strokeWidth={1.4} strokeLinecap="round" />
        <Leaf x={42.5} y={25.6} turn={62} fill="#8ea35c" />
        <Leaf x={42.4} y={21.4} turn={48} fill="#8ea35c" />
        <Leaf x={42.2} y={21.4} turn={-58} fill="#a5b874" scale={0.9} />
        <Leaf x={40.8} y={15.8} turn={-14} fill="#a5b874" />
        <circle cx={44.6} cy={27.6} r={1.7} fill="#4c5a34" {...FINE} />
      </>
    ),
  },
  'straw-hat': {
    on: 'head',
    covers: true,
    art: (
      <>
        <path d="M23.4 19.6 C23 10.4 26 7.6 32 7.6 C38 7.6 41 10.4 40.6 19.6 Z" fill="#e8c673" {...EDGE} />
        <ellipse cx={32} cy={19.8} rx={16.6} ry={4} fill="#e8c673" {...EDGE} />
        <path d="M23.3 17.6 C27 20.2 37 20.2 40.7 17.6 L40.7 14.6 C37 17 27 17 23.3 14.6 Z" fill="#b8503c" />
        <path d="M18.4 20.6 C24 22.6 40 22.6 45.6 20.6" fill="none" stroke="#c79c45" strokeWidth={1.1} strokeLinecap="round" />
      </>
    ),
  },
  'leaf-earrings': {
    on: 'head',
    art: (
      <>
        <path d="M22.4 30 V32.6 M41.6 30 V32.6" stroke="#c8952f" strokeWidth={1.2} strokeLinecap="round" />
        <Leaf x={22.4} y={38} turn={0} fill="#e9b949" scale={1.05} />
        <Leaf x={41.6} y={38} turn={0} fill="#e9b949" scale={1.05} />
      </>
    ),
  },
  'quill-brooch': {
    on: 'body',
    art: (
      <>
        <path d="M17 60.4 C16 55 18.6 49.8 24.6 47.4 C25.4 53 23 58 17 60.4 Z" fill="#fbf4e2" {...FINE} />
        <path d="M15.8 62.4 L23 50" stroke="#a5752f" strokeWidth={1.2} strokeLinecap="round" />
        <circle cx={19.6} cy={56.2} r={1.9} fill="#e6b346" {...FINE} />
      </>
    ),
  },
  sparrow: {
    on: 'body',
    art: (
      <>
        <path d="M53 47.8 L58.4 50.6 L57.4 47 L54 44.4 Z" fill="#6f4c35" {...FINE} />
        <path d="M43 42 C43 38.4 45.6 36.6 48.2 36.8 C51 37 52.2 39 52.6 41 C54.6 43 54.8 46 53 48 C50 50.4 45.4 49.6 44 46.6 C43.2 45 43 43.6 43 42 Z" fill="#a9764e" {...FINE} />
        <path d="M43.2 43.4 C46 43 47.8 45 47.6 49.2 C45.8 48.8 43.2 46.8 43.2 43.4 Z" fill="#f1e2c8" />
        <path d="M49 43 C52.2 42.8 54 45 53 48 C50.6 48 49 46 49 43 Z" fill="#7d553a" />
        <path d="M43.2 40.4 L40.4 41.4 L43.2 42.6 Z" fill="#e0a040" {...FINE} strokeWidth={0.6} />
        <circle cx={46.2} cy={40.2} r={1} fill="#2a201b" />
        <path d="M46.6 49.4 V51.4 M49.4 49.6 V51.6" stroke="#8a5a2c" strokeWidth={1.1} strokeLinecap="round" />
      </>
    ),
  },
  'potters-cap': {
    on: 'head',
    covers: true,
    art: (
      <>
        <path d="M21.6 22 C20.6 12.4 25.6 9.6 32 9.6 C38.4 9.6 43.4 12.4 42.4 22 C38.6 18.8 25.4 18.8 21.6 22 Z" fill="#5a8f8d" {...EDGE} />
        <path d="M21.5 22.6 C25.4 18.8 38.6 18.8 42.5 22.6 L42.7 18.8 C39 15.2 25 15.2 21.3 18.8 Z" fill="#e9dcc0" {...EDGE} />
      </>
    ),
  },
  garland: {
    on: 'head',
    art: (
      <>
        <path d="M21.6 23.6 C24 18.4 40 18.4 42.4 23.6" fill="none" stroke="#6d8a4c" strokeWidth={2.4} strokeLinecap="round" />
        <Leaf x={25} y={18.8} turn={-30} fill="#8fb06a" scale={0.7} />
        <Leaf x={39} y={18.8} turn={30} fill="#8fb06a" scale={0.7} />
        <Flower x={22.4} y={22.8} fill="#f2ede2" />
        <Flower x={27} y={19.4} fill="#e58d97" />
        <Flower x={32} y={18.4} fill="#f2ede2" r={1.7} />
        <Flower x={37} y={19.4} fill="#8f9fd0" />
        <Flower x={41.6} y={22.8} fill="#f2ede2" />
      </>
    ),
  },
  'silver-clasp': {
    on: 'body',
    art: (
      <>
        <path d="M24.4 46 Q28 50.4 32 49.4 Q36 50.4 39.6 46" fill="none" stroke="#7f8b97" strokeWidth={2.6} strokeLinecap="round" />
        <path d="M24.4 46 Q28 50.4 32 49.4 Q36 50.4 39.6 46" fill="none" stroke="#e8edf1" strokeWidth={1.2} strokeDasharray="1.2 1.2" strokeLinecap="round" />
        <circle cx={32} cy={50} r={4.2} fill="#d5dde4" {...EDGE} />
        <path d="M32 47.2 L33.2 49.4 L34.8 50 L33.2 50.8 L32 52.8 L30.8 50.8 L29.2 50 L30.8 49.4 Z" fill="#6f93ad" />
      </>
    ),
  },
  owl: {
    on: 'body',
    art: (
      <>
        <path d="M42.6 35.2 L45.4 36.6 L51 36.6 L53.8 35.2 C54.8 39 55.2 44 53.4 47.4 C51.4 50.6 45 50.6 43 47.4 C41.2 44 41.6 39 42.6 35.2 Z" fill="#8f7156" {...FINE} />
        <path d="M45 43.6 C46.6 42.6 49.8 42.6 51.4 43.6 C51.8 47 50.4 49.2 48.2 49.4 C46 49.2 44.6 47 45 43.6 Z" fill="#e9d9bb" />
        <path d="M46.6 45.4 l1.6 1 l1.6 -1" fill="none" stroke="#a8875f" strokeWidth={0.9} strokeLinecap="round" />
        <circle cx={45.7} cy={39.8} r={2.7} fill="#f7ecd2" {...FINE} strokeWidth={0.6} />
        <circle cx={50.7} cy={39.8} r={2.7} fill="#f7ecd2" {...FINE} strokeWidth={0.6} />
        <circle cx={45.9} cy={39.9} r={1.35} fill="#2a201b" />
        <circle cx={50.5} cy={39.9} r={1.35} fill="#2a201b" />
        <path d="M48.2 40.8 L47.3 42 L48.2 43.4 L49.1 42 Z" fill="#e0a040" />
      </>
    ),
  },
  laurel: {
    on: 'head',
    art: (
      <>
        <path d="M22 28 C20.6 21.6 24 17 30.4 16 M42 28 C43.4 21.6 40 17 33.6 16" fill="none" stroke="#b98722" strokeWidth={1.4} strokeLinecap="round" />
        {(
          [
            [21.6, 27, -28],
            [21.4, 23, -12],
            [23.2, 19.4, 14],
            [26.6, 17, 40],
          ] as const
        ).map(([x, y, turn]) => (
          <g key={x}>
            <Leaf x={x} y={y} turn={turn} fill="#edc04f" scale={0.95} />
            <Leaf x={64 - x} y={y} turn={-turn} fill="#edc04f" scale={0.95} />
          </g>
        ))}
      </>
    ),
  },
  'feather-pen': {
    on: 'head',
    art: (
      <>
        <path d="M42 26 C41.2 20 43.6 14.6 49.6 12.4 C50.6 18.2 48 23.4 42 26 Z" fill="#fbf4e2" {...FINE} />
        <path d="M44 21.6 L46.4 21.2 M45.2 18.6 L47.8 18" stroke="#c9b893" strokeWidth={0.9} strokeLinecap="round" />
        <path d="M38.8 31.4 L47.6 15.4" stroke="#a5752f" strokeWidth={1.3} strokeLinecap="round" />
      </>
    ),
  },
  'ember-pin': {
    on: 'body',
    art: (
      <>
        <circle cx={20.6} cy={54.4} r={4.8} fill="#5b3a2c" {...EDGE} />
        <path d="M20.6 49.8 C23.6 52.2 24.2 54 23.6 55.8 C23 57.6 21.8 58.2 20.6 58.2 C19.4 58.2 18.2 57.6 17.6 55.8 C17.2 54.4 18 53.4 18.8 52.6 C19.2 53.2 19.6 53.4 20 53.4 C20.4 52.4 20.8 51.4 20.6 49.8 Z" fill="#f08a34" />
        <path d="M20.7 54 C22 55.2 22.2 57.6 20.6 57.6 C19 57.6 19.2 55.4 20.7 54 Z" fill="#fbd76f" />
      </>
    ),
  },
};
