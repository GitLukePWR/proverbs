import { X } from 'lucide-react';
import type { Greeting } from '../domain/greeting';

/**
 * The greeting after missed days, as one short card above the date: what it
 * says depends on the time away (see greetingFor). It asks for nothing,
 * because the proverb is right below it, and it never says a streak was lost.
 */
export function WelcomeBackPanel({ greeting, onClose }: { greeting: Greeting; onClose: () => void }) {
  return (
    <section aria-label="Welcome back" className="card relative mb-6 px-card py-4 md:mb-8 md:py-5 lg:mt-1" data-greeting={greeting.kind}>
      <button type="button" onClick={onClose} className="icon-btn absolute right-1 top-1 md:right-2 md:top-2" aria-label="Close welcome back">
        <X size={20} aria-hidden />
      </button>
      <p className="pr-7 font-serif text-title-sm leading-snug text-forest text-balance md:text-title">{greeting.opening}.</p>
      {greeting.detail && <p className="mt-1 text-body-sm leading-relaxed text-muted">{greeting.detail}</p>}
    </section>
  );
}
