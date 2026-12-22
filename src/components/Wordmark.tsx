import { Link } from 'react-router';

const CLASS = 'group -mx-1 inline-flex min-h-11 items-center px-1 font-serif text-display-sm leading-none tracking-[-0.02em] text-forest';

/** The Wize wordmark: an italic serif W with a small sage "seed" for the dot. `plain` is the name alone, where there is nowhere to go yet. */
export function Wordmark({ className = '', plain = false }: { className?: string; plain?: boolean }) {
  const mark = (
    <>
      <span className="italic font-medium" style={{ fontVariationSettings: "'opsz' 72" }}>
        W
      </span>
      <span className="font-normal" style={{ fontVariationSettings: "'opsz' 72" }}>
        ize
      </span>
      <span
        aria-hidden
        className="ml-[3px] mt-[0.55em] inline-block h-[6px] w-[6px] self-start rounded-full bg-sage transition-transform duration-500 ease-calm group-hover:scale-125"
      />
    </>
  );
  if (plain) {
    return (
      <p className={`${CLASS} ${className}`}>
        <span aria-hidden className="inline-flex items-center">
          {mark}
        </span>
        <span className="sr-only">Wize</span>
      </p>
    );
  }
  return (
    <Link to="/" aria-label="Wize — go to today" className={`${CLASS} ${className}`}>
      {mark}
    </Link>
  );
}
