import { BookOpen, PenLine, ShieldCheck, Signpost, X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { Link } from 'react-router';

/**
 * First-run welcome on Today: what the daily ritual is, and where your
 * reflections live. One panel, inline above the day's reading, so it never
 * blocks the proverb. Start or × closes it for good; Settings leaves it open.
 */
export function WelcomePanel({ onDismiss }: { onDismiss: () => void }) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="card relative mt-6 px-5 py-5 md:mt-8 md:px-7 md:py-6">
      <button type="button" onClick={onDismiss} className="icon-btn absolute right-2 top-2 md:right-3 md:top-3" aria-label="Close welcome">
        <X size={20} aria-hidden />
      </button>
      <p className="eyebrow pr-12">Welcome to Wize</p>
      <h2 id={titleId} className="mt-1 pr-10 font-serif text-[1.45rem] leading-snug text-forest md:text-2xl">
        One proverb a day, put into practice
      </h2>
      <ol className="mt-4 space-y-3">
        <Step icon={<BookOpen size={17} aria-hidden />} title="Read">
          A short passage from Proverbs, then what it means in today’s words.
        </Step>
        <Step icon={<Signpost size={17} aria-hidden />} title="Try">
          One thing to practise, or a real-life choice in Wisdom in Action.
        </Step>
        <Step icon={<PenLine size={17} aria-hidden />} title="Reflect">
          Three short questions. A line or two is plenty; it saves as you type.
        </Step>
      </ol>

      <div className="mt-4 flex gap-3 rounded-xl bg-sage-wash/60 px-4 py-3 text-sm leading-relaxed text-ink">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
        <p>Your reflections stay in this browser, on this device. No account, no tracking. A backup from Settings keeps them safe if this browser’s data is cleared.</p>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={onDismiss} className="btn-primary">
          Start with today’s proverb
        </button>
        <Link to="/settings" className="btn-quiet">
          Backup settings
        </Link>
      </div>
    </section>
  );
}

function Step({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-wash text-forest">{icon}</span>
      <p className="text-[0.95rem] leading-relaxed text-muted">
        <span className="font-semibold text-ink">{title}.</span> {children}
      </p>
    </li>
  );
}
