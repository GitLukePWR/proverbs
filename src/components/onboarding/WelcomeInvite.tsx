import { ArrowRight, Info, ShieldCheck, X } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';
import { services } from '../../app/services';

/**
 * The first-run welcome on Today: what Wize is in one line, that
 * reflections stay on this device, and an invitation to make it yours
 * (onboarding, at /welcome). Deliberately compact, so on a phone today's
 * proverb still starts on the first screen. Closing it (×) dismisses it
 * for good; every choice stays in Settings.
 */
export function WelcomeInvite({ onDismiss }: { onDismiss: () => void }) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="card relative mt-5 px-5 py-4 md:mt-7 md:px-6 md:py-5">
      <button type="button" onClick={onDismiss} className="icon-btn absolute right-1 top-1 md:right-2 md:top-2" aria-label="Close welcome">
        <X size={20} aria-hidden />
      </button>
      <p className="eyebrow pr-10">Welcome to Wize</p>
      <h2 id={titleId} className="mt-1 pr-8 font-serif text-title-sm leading-snug text-forest text-balance md:text-title">
        One proverb a day, put into practice
      </h2>
      <p className="mt-1.5 flex gap-2 text-body-sm leading-relaxed text-muted">
        {services.storageIsPersistent ? (
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
        ) : (
          <Info size={16} className="mt-0.5 shrink-0" aria-hidden />
        )}
        <span>
          Read it, practise it, reflect.{' '}
          {services.storageIsPersistent
            ? 'Your reflections stay on this device, with no account.'
            : 'This browser is blocking storage, so reflections last only while this tab is open.'}
        </span>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link to="/welcome" className="btn-primary">
          Make it yours <ArrowRight size={16} aria-hidden />
        </Link>
        <span className="text-caption text-muted">About a minute</span>
      </div>
    </section>
  );
}
