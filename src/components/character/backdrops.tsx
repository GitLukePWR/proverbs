import type { ReactNode } from 'react';
import type { BackdropId } from '../../domain/character';

/**
 * What stands behind the figure, on the same 64-unit grid, clipped to the
 * disc. The figure covers the middle, so each scene is told at the sides
 * and along the top, in a few flat shapes that still read at 28px.
 */

const FULL = 'M0 0 H64 V64 H0 Z';

function Tree({ x, y, r, fill, light, trunk = '#7a5a3d' }: { x: number; y: number; r: number; fill: string; light: string; trunk?: string }) {
  return (
    <>
      <path d={`M${x} ${y} V${y + r + 11}`} stroke={trunk} strokeWidth={2.4} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r} fill={fill} />
      <circle cx={x - r * 0.28} cy={y - r * 0.3} r={r * 0.5} fill={light} />
    </>
  );
}

const Pine = ({ x, y }: { x: number; y: number }) => (
  <>
    <path d={`M${x} ${y} L${x + 6} ${y + 9} L${x - 6} ${y + 9} Z M${x} ${y + 5} L${x + 7.4} ${y + 17} L${x - 7.4} ${y + 17} Z`} fill="#4f7263" />
    <path d={`M${x} ${y} L${x + 2.8} ${y + 4.2} L${x} ${y + 3.4} L${x - 2.8} ${y + 4.2} Z`} fill="#fbfdff" />
  </>
);

const Star = ({ x, y, r = 2.2 }: { x: number; y: number; r?: number }) => (
  <path d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`} fill="#fbeebd" />
);

/** A shelf of books: x, width, height and colour of each spine. */
const Books = ({ y, books }: { y: number; books: readonly (readonly [number, number, number, string])[] }) => (
  <>
    {books.map(([x, w, h, fill]) => (
      <rect key={x} x={x} y={y - h} width={w} height={h} rx={0.6} fill={fill} />
    ))}
    <path d={`M0 ${y + 0.9} H64`} stroke="#57392a" strokeWidth={1.8} />
  </>
);

/** One scroll lying on a shelf, tied in the middle. */
const Scroll = ({ x, y, tie }: { x: number; y: number; tie: string }) => (
  <>
    <path d={`M${x} ${y} H${x + 14}`} stroke="#e0ad5c" strokeWidth={2.4} strokeLinecap="round" />
    <path d={`M${x + 2} ${y} H${x + 12}`} stroke="#f7ecd0" strokeWidth={5} />
    <path d={`M${x + 7} ${y - 2.5} V${y + 2.5}`} stroke={tie} strokeWidth={1.5} />
  </>
);

export const BACKDROP_ART: Record<BackdropId, ReactNode> = {
  'dawn-hills': (
    <>
      <path d={FULL} fill="#fbe3c2" />
      <path d="M0 0 H64 V15 C44 19 20 19 0 15 Z" fill="#f6cdae" />
      <circle cx={52} cy={25} r={6.4} fill="#f29b4f" />
      <path d="M0 33 C8 26 15 27 22 34 C34 26 50 27 64 36 V64 H0 Z" fill="#c3cf9c" />
      <path d="M0 42 C14 34 26 42 38 40 C48 38 56 40 64 45 V64 H0 Z" fill="#8fab78" />
    </>
  ),
  'olive-grove': (
    <>
      <path d={FULL} fill="#e4ecd2" />
      <path d="M0 40 C16 35 46 35 64 40 V64 H0 Z" fill="#c2c98c" />
      <Tree x={9} y={26} r={9.4} fill="#7d8f55" light="#9aab70" />
      <Tree x={55.5} y={26} r={9.4} fill="#7d8f55" light="#9aab70" />
      <path d="M12.6 29.6 V29.7 M6.4 31 V31.1 M52 30.4 V30.5 M58 29.4 V29.5" stroke="#46513a" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  'starry-night': (
    <>
      <path d={FULL} fill="#33457a" />
      <path d="M54.6 15.4 A6 6 0 1 0 57.6 24.4 A7 7 0 0 1 54.6 15.4 Z" fill="#fbe7a6" />
      <Star x={11} y={20} r={3} />
      <Star x={19} y={9} />
      <Star x={43} y={6.4} />
      <Star x={6.4} y={33} r={1.8} />
      <Star x={58} y={34} r={2} />
      <path d="M0 45 C14 38 24 46 40 42 C50 40 58 42 64 46 V64 H0 Z" fill="#222f58" />
    </>
  ),
  'market-awning': (
    <>
      <path d={FULL} fill="#f1dfbd" />
      <path d="M0 0 H64 V17 H0 Z" fill="#fbf3e0" />
      {[0, 16, 32, 48].map((x) => (
        <path key={x} d={`M${x} 0 H${x + 8} V18 A4 4.6 0 0 1 ${x} 18 Z`} fill="#c65a44" />
      ))}
      {[8, 24, 40, 56].map((x) => (
        <path key={x} d={`M${x} 0 H${x + 8} V18 A4 4.6 0 0 1 ${x} 18 Z`} fill="#fbf3e0" />
      ))}
      <path d="M0 45 H64 V64 H0 Z" fill="#b07a4c" />
      <g fill="#e08a3c">
        <circle cx={5} cy={43} r={3.4} />
        <circle cx={11.6} cy={43} r={3.4} />
        <circle cx={8.3} cy={38.4} r={3.4} />
      </g>
      <g fill="#8aa45a">
        <circle cx={53} cy={43} r={3.4} />
        <circle cx={59.6} cy={43} r={3.4} />
        <circle cx={56.3} cy={38.4} r={3.4} />
      </g>
    </>
  ),
  'quiet-river': (
    <>
      <path d={FULL} fill="#d8e9e6" />
      <path d="M0 29 C10 21 22 23 30 28 C42 21 54 22 64 28 V40 H0 Z" fill="#9dbb8b" />
      <path d="M0 35 C20 32 44 32 64 35 V64 H0 Z" fill="#6ea7bb" />
      <path d="M3 41 H13 M51 40 H61 M6 47 H17 M47 47 H60" stroke="#d3ebf0" strokeWidth={1.7} strokeLinecap="round" />
      <path d="M7 37 C6 30 7 26 8 21 M10.4 37 C10.4 31 11.6 28 13 25 M55 36 C55.4 30 54.4 27 53 23" fill="none" stroke="#567a4a" strokeWidth={1.7} strokeLinecap="round" />
      <path d="M8 20 V24 M13 24 V27.4 M53 22 V26" stroke="#8a5a36" strokeWidth={2.8} strokeLinecap="round" />
    </>
  ),
  'reading-room': (
    <>
      <path d={FULL} fill="#8d6246" />
      <Books y={19} books={[[8, 5, 13, '#d8a24a'], [14, 4, 11, '#5e8a7a'], [19, 5, 14, '#e8dabb'], [40, 5, 13, '#a94f42'], [46, 4, 11, '#e8dabb'], [51, 5, 13, '#5e8a7a']]} />
      <Books y={38} books={[[0, 5, 14, '#a94f42'], [6, 5, 12, '#e8dabb'], [12, 5, 14, '#4f6a94'], [46, 5, 12, '#d8a24a'], [52, 5, 14, '#4f6a94'], [58, 6, 12, '#a94f42']]} />
      <Books y={57} books={[[0, 6, 14, '#5e8a7a'], [57, 6, 14, '#d8a24a']]} />
    </>
  ),
  'fig-courtyard': (
    <>
      <path d={FULL} fill="#f0dab2" />
      <path d="M43 64 V31 C43 20 61 20 61 31 V64 Z" fill="#c4966a" />
      <path d="M46 64 V32 C46 24.4 58 24.4 58 32 V64 Z" fill="#8fb3b8" />
      <path d="M0 14 C9 13 17 11 26 4" fill="none" stroke="#7a5a3d" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M9 14 C4 18 2 24 5 30 C7 28.6 8 28.6 9.4 31.4 C11.6 28.8 12.6 28.6 14.4 30 C17 24 14.6 18 9 14 Z" fill="#6d9455" />
      <path d="M9 15.4 V27" stroke="#4f7340" strokeWidth={1.2} strokeLinecap="round" />
      <path d="M22 7 C17 9.6 16 14.6 18.4 18.6 C20 17.4 21 17.6 22 19.6 C24 17.6 25 17.4 26.6 18.2 C28.4 13.4 26.6 9.4 22 7 Z" fill="#86ab66" />
      <path d="M3.4 34 C0.4 38.6 1.4 43 4.6 43 C7.8 43 8.8 38.6 5.8 34 Z" fill="#74497a" />
    </>
  ),
  'city-dusk': (
    <>
      <path d={FULL} fill="#f0a47c" />
      <path d="M0 0 H64 V14 C44 19 20 19 0 14 Z" fill="#b77f9c" />
      <circle cx={13} cy={19} r={4.6} fill="#fbdc95" />
      <path d="M0 33 H4 V29 H8 V33 H12 V29 H16 V33 H20 V29 H24 V33 H40 V20 H43 V17 H47 V20 H51 V17 H55 V20 H58 V33 H64 V64 H0 Z" fill="#6f5472" />
      <path d="M47.4 28 V26.4 A1.7 1.7 0 0 1 50.8 26.4 V28 Z M52 40 H55 V44 H52 Z M7 40 H10 V44 H7 Z" fill="#fbd977" stroke="#fbd977" strokeWidth={0.9} />
    </>
  ),
  vineyard: (
    <>
      <path d={FULL} fill="#f7ebc9" />
      <circle cx={13} cy={16} r={4.6} fill="#f2c25a" />
      <path d="M0 31 C16 22 46 22 64 31 V64 H0 Z" fill="#cfc283" />
      <path d="M0 35 C5 31 9 29 14 27.4 M0 45 C7 38 13 33 20 28 M6 58 C12 46 18 38 25 29 M64 35 C59 31 55 29 50 27.4 M64 45 C57 38 51 33 44 28 M58 58 C52 46 46 38 39 29" fill="none" stroke="#6f9150" strokeWidth={3.6} strokeLinecap="round" />
      <path d="M4 40 V40.1 M10 35.6 V35.7 M60 40 V40.1 M54 35.6 V35.7 M9 51 V51.1 M55 51 V51.1" stroke="#74497a" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  'mountain-lake': (
    <>
      <path d={FULL} fill="#dcebf2" />
      <path d="M-4 40 L12 13 L28 40 Z M32 40 L50 9 L70 40 Z" fill="#8ba0b6" />
      <path d="M12 13 L17 21.4 L13.6 20 L11.4 22.6 L7 21.4 Z M50 9 L56 18.6 L52 17 L49 20.4 L44.4 18.6 Z" fill="#fbfdff" />
      <path d="M0 38 C20 36 44 36 64 38 V64 H0 Z" fill="#5c97ac" />
      <path d="M3 43.6 H12 M52 43 H61 M6 49 H15 M49 49 H59" stroke="#c6e2ea" strokeWidth={1.7} strokeLinecap="round" />
    </>
  ),
  'autumn-orchard': (
    <>
      <path d={FULL} fill="#f8e7c6" />
      <path d="M0 41 C18 36 46 36 64 41 V64 H0 Z" fill="#d6b56a" />
      <Tree x={9} y={25} r={10} fill="#d2703a" light="#e6954e" />
      <Tree x={55.5} y={25} r={10} fill="#b84f35" light="#d2703a" />
      <path d="M12.6 29 V29.1 M5.6 29.6 V29.7 M52 29.4 V29.5 M59 28 V28.1" stroke="#fbd36b" strokeWidth={3} strokeLinecap="round" />
      <path d="M3 46 l3 1 M58 46 l3 -1" stroke="#c65a34" strokeWidth={2.2} strokeLinecap="round" />
    </>
  ),
  'first-snow': (
    <>
      <path d={FULL} fill="#b3c6d8" />
      <Pine x={9} y={20} />
      <Pine x={55} y={20} />
      <path d="M0 38 C16 33 46 33 64 38 V64 H0 Z" fill="#f5f9fc" />
      <path d="M18 10 V10.1 M46 8 V8.1 M4 14 V14.1 M60 13 V13.1 M21 25 V25.1 M43.6 24 V24.1 M31 4 V4.1" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" />
    </>
  ),
  'worn-path': (
    <>
      <path d={FULL} fill="#dfecdf" />
      <path d="M0 29 C14 21 30 27 44 25 C54 23 60 25 64 27 V64 H0 Z" fill="#a9c181" />
      <path d="M53.4 24.4 C48 28.4 60 31 56 35 C50 41 4 38 2 50 L0 64 H24 C14 50 62 47 62.6 36 C63 31 53.4 29.6 55.6 24.4 Z" fill="#ead2a0" />
      <path d="M9.6 26 V34" stroke="#7a5a3d" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M4 20.6 H13 L16.6 23.2 L13 25.8 H4 Z" fill="#b5814f" />
    </>
  ),
  'scroll-hall': (
    <>
      <path d={FULL} fill="#7a5640" />
      <path d="M0 22.4 H64 M0 42.4 H64" stroke="#54382a" strokeWidth={2.2} />
      <Scroll x={4} y={18.6} tie="#b8503c" />
      <Scroll x={8} y={13.2} tie="#4f7f78" />
      <Scroll x={46} y={18.6} tie="#4f7f78" />
      <Scroll x={42} y={13.2} tie="#d8a24a" />
      <Scroll x={2} y={38.6} tie="#4f7f78" />
      <Scroll x={-3} y={33.2} tie="#d8a24a" />
      <Scroll x={48} y={38.6} tie="#b8503c" />
      <Scroll x={53} y={33.2} tie="#4f7f78" />
      <Scroll x={-4} y={52} tie="#b8503c" />
      <Scroll x={54} y={52} tie="#d8a24a" />
    </>
  ),
};
