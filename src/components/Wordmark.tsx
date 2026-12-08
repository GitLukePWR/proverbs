import { Link } from 'react-router';

/** The Wize wordmark: an italic serif W with a small sage "seed" for the dot. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <Link
      to="/"
      aria-label="Wize — go to today"
      className={`group -mx-1 inline-flex min-h-11 items-center px-1 font-serif text-display-sm leading-none tracking-[-0.02em] text-forest ${className}`}
    >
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
    </Link>
  );
}
