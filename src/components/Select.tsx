import { ChevronDown } from 'lucide-react';
import type { ComponentPropsWithoutRef } from 'react';

/**
 * The one select menu: Wize's own field and arrow, at least 44px tall. It is
 * a native select, so the phone's own picker, the keyboard and screen readers
 * work as usual. `pill` is the compact round one, as wide as its content.
 */
export function Select({ pill = false, className = '', children, ...props }: ComponentPropsWithoutRef<'select'> & { pill?: boolean }) {
  return (
    <span className={`relative ${pill ? 'inline-block max-w-full' : 'block'}`}>
      <select
        {...props}
        className={`field min-h-11 cursor-pointer appearance-none truncate py-2.5 text-body-sm disabled:cursor-default ${pill ? 'w-auto max-w-full rounded-full pr-10' : 'pr-11'} ${className}`}
      >
        {children}
      </select>
      <ChevronDown size={16} aria-hidden className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sage-deep" />
    </span>
  );
}
