import type { ReactNode } from 'react';

export type EmptyArtName = 'journal' | 'saved' | 'lost' | 'offline' | 'sprout';

/**
 * The pictures on empty screens. One style: a soft sage circle, a ground
 * line, one paper object drawn in a rounded 2px forest line, and one sage
 * leaf. Every colour is a palette token, so dark mode follows by itself.
 */
const LINE = 'stroke-forest';

/** The sage leaf every picture shares, growing up and to the right from (0, 0). */
function Leaf({ at, flip = false }: { at: [number, number]; flip?: boolean }) {
  return <path d="M0 0C-1-9 5-15 15-15 15-5 9 1 0 0Z" transform={`translate(${at[0]} ${at[1]})${flip ? ' scale(-1 1)' : ''}`} className={`fill-sage ${LINE}`} />;
}

const PICTURES: Record<EmptyArtName, ReactNode> = {
  // An open book with a sprig growing from its fold.
  journal: (
    <>
      <path d="M80 92V56" className={LINE} />
      <Leaf at={[80, 66]} />
      <Leaf at={[80, 56]} flip />
      <path d="M80 98C70 90 56 88 40 90V66C56 64 70 66 80 74 90 66 104 64 120 66V90C104 88 90 90 80 98Z" className={`fill-paper ${LINE}`} />
      <path d="M80 74V98" className={LINE} />
      <path d="M50 74C57 73.5 64 75 70 78M50 81C57 80.5 64 82 70 85M110 74C103 73.5 96 75 90 78" className="stroke-sage" />
    </>
  ),
  // A page with a ribbon to mark it.
  saved: (
    <>
      <rect x="54" y="34" width="52" height="66" rx="6" className={`fill-paper ${LINE}`} />
      <path d="M64 70H82M64 79H96M64 88H90" className="stroke-sage" />
      <path d="M84 28H98V58L91 52 84 58Z" className={`fill-sage ${LINE}`} />
      <path d="M118 100V84" className={LINE} />
      <Leaf at={[118, 90]} />
    </>
  ),
  // A signpost where the path runs out.
  lost: (
    <>
      <path d="M78 100V36" className={LINE} />
      <path d="M58 42H98L106 50 98 58H58Z" className={`fill-paper ${LINE}`} />
      <path d="M98 64H64L56 71 64 78H98Z" className={`fill-paper ${LINE}`} />
      <path d="M66 50H90M72 71H90" className="stroke-sage" />
      <path d="M112 100V88" className={LINE} />
      <Leaf at={[112, 93]} />
    </>
  ),
  // A cloud over a small hill, its rain a dotted line that doesn't arrive.
  offline: (
    <>
      <path d="M58 68C48 68 44 52 56 49 57 34 80 31 86 44 98 38 110 48 106 58 112 62 108 68 102 68Z" className={`fill-paper ${LINE}`} />
      <path d="M66 77V80M80 77V80M94 77V80" className="stroke-sage" />
      <path d="M44 100C56 86 88 86 100 100Z" className={`fill-paper ${LINE}`} />
      <path d="M114 100V88" className={LINE} />
      <Leaf at={[114, 93]} />
    </>
  ),
  // A seedling in a pot: the start of something.
  sprout: (
    <>
      <path d="M80 74V46" className={LINE} />
      <Leaf at={[80, 62]} />
      <Leaf at={[80, 52]} flip />
      <path d="M64 80H96L92 100H68Z" className={`fill-paper ${LINE}`} />
      <rect x="60" y="72" width="40" height="9" rx="3" className={`fill-paper ${LINE}`} />
      <path d="M76 90H84" className="stroke-sage" />
    </>
  ),
};

/** Decoration only: the words beside it say everything. */
export function EmptyArt({ art }: { art: EmptyArtName }) {
  return (
    <svg viewBox="20 12 120 96" aria-hidden focusable="false" data-empty-art={art} className="h-30 w-auto max-w-full" fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="80" cy="60" r="44" className="fill-sage-wash" />
      {PICTURES[art]}
      <path d="M32 100H128" className="stroke-line-strong" />
    </svg>
  );
}
