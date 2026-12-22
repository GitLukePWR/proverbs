import { BarChart3, Check, CircleCheck, Infinity as InfinityIcon, Map as MapIcon, RotateCcw, Snowflake, Sparkles, X } from 'lucide-react';
import { type RefObject, useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { services } from '../app/services';
import {
  type Feature,
  FREE_FOREVER,
  formatPounds,
  isFeature,
  PAYWALL_REASONS,
  type Plan,
  PLAN_LABELS,
  PLANS,
  PREMIUM_BENEFITS,
  PRICES,
  yearlyPerMonth,
  yearlySaving,
} from '../domain/entitlement';
import { GOING_BACK } from '../domain/navigation';
import { usePremium } from '../hooks/usePremium';
import { PURCHASE_FAILED, RESTORE_FAILED } from '../platform/entitlement/provider';
import { DemoOutcomePicker } from '../components/premium/DemoOutcomePicker';

const BENEFIT_ICONS = [InfinityIcon, MapIcon, RotateCcw, Snowflake, BarChart3];

type Purchase = { state: 'idle' } | { state: 'pending' } | { state: 'cancelled' } | { state: 'failed'; message: string } | { state: 'done' };
type Restore = { state: 'idle' } | { state: 'pending' } | { state: 'nothing' } | { state: 'failed'; message: string };

/** The reason line for `?from=`, if it names a premium feature. */
export function paywallReason(from: string | null): string | null {
  return from && isFeature(from) ? (PAYWALL_REASONS[from as Feature] ?? null) : null;
}

/** The price line for a plan, e.g. "£4.99 a month". */
export const planPrice = (plan: Plan) => `${formatPounds(PRICES[plan])} a ${plan === 'monthly' ? 'month' : 'year'}`;

/**
 * The paywall: what Premium adds, the price, what stays free, and restore.
 * Calm and honest (vision §5.1, roadmap §4): no countdowns, no pressure,
 * the monthly plan chosen by default (the smaller commitment), and Close is
 * always in view. While the provider is the demo it says so plainly: no
 * payment is taken and Premium is turned on for free on this device.
 * Opened with `?from=<feature>` it starts by naming what led here.
 */
export function PremiumScreen() {
  const { premium, entitlement, demo } = usePremium();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const reason = paywallReason(params.get('from'));
  const [plan, setPlan] = useState<Plan>('monthly');
  const [purchase, setPurchase] = useState<Purchase>({ state: 'idle' });
  const [restore, setRestore] = useState<Restore>({ state: 'idle' });
  const doneRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const planLegendId = useId();

  const close = () => (location.key !== 'default' ? navigate(-1) : navigate('/', { state: GOING_BACK }));

  const justUnlocked = purchase.state === 'done';
  useEffect(() => {
    if (justUnlocked) doneRef.current?.focus();
  }, [justUnlocked]);

  const buy = async () => {
    if (purchase.state === 'pending' || restore.state === 'pending') return;
    setPurchase({ state: 'pending' });
    setRestore({ state: 'idle' });
    try {
      const outcome = await services.entitlement.purchase(plan);
      if (outcome.status === 'purchased') setPurchase({ state: 'done' });
      else if (outcome.status === 'cancelled') setPurchase({ state: 'cancelled' });
      else setPurchase({ state: 'failed', message: outcome.message });
    } catch {
      setPurchase({ state: 'failed', message: PURCHASE_FAILED });
    }
  };

  const restorePurchases = async () => {
    if (restore.state === 'pending' || purchase.state === 'pending') return;
    setRestore({ state: 'pending' });
    setPurchase({ state: 'idle' });
    try {
      const outcome = await services.entitlement.restore();
      if (outcome.status === 'restored') {
        setRestore({ state: 'idle' });
        setPurchase({ state: 'done' });
      } else if (outcome.status === 'nothing') setRestore({ state: 'nothing' });
      else setRestore({ state: 'failed', message: outcome.message });
    } catch {
      setRestore({ state: 'failed', message: RESTORE_FAILED });
    }
  };

  const busy = purchase.state === 'pending' || restore.state === 'pending';
  const pendingLabel = demo ? 'Turning on Premium…' : 'Opening checkout…';

  return (
    <div className="mx-auto max-w-[40rem] lg:max-w-[62rem]">
      {/* Close stays in view however far the page scrolls. */}
      <div className="pointer-events-none sticky top-[calc(4.75rem+env(safe-area-inset-top))] z-20 flex h-0 justify-end">
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          data-paywall-close
          className="icon-btn pointer-events-auto -mr-2 -mt-1 border border-line bg-paper/95 shadow-[0_4px_14px_-8px_rgb(35_56_44/0.4)] backdrop-blur-sm"
        >
          <X size={20} aria-hidden />
        </button>
      </div>

      {justUnlocked || premium ? (
        <div className="lg:max-w-[40rem]">
          <PremiumOn justUnlocked={justUnlocked} plan={entitlement.plan} demo={demo} headingRef={doneRef} onContinue={close} />
        </div>
      ) : (
        <>
          <header className="pr-12">
            {reason ? (
              <p className="inline-flex items-center gap-1.5 rounded-full bg-sage-wash px-3 py-1.5 text-body-sm font-medium text-forest" data-paywall-reason>
                <Sparkles size={16} aria-hidden className="text-sage-deep" /> {reason}
              </p>
            ) : (
              <p className="eyebrow">Wize Premium</p>
            )}
            <h1 id={headingId} className="mt-4 font-serif text-display leading-tight tracking-[-0.015em] text-forest text-balance md:text-display-lg">
              Go deeper with Proverbs
            </h1>
            <p className="mt-2 max-w-prose text-ui leading-relaxed text-muted text-pretty">
              More practice, more review and a clearer view of how you’re growing. Everything you have now stays free.
            </p>
          </header>

          {/* Phone: one column. Wide screens: what Premium adds on the left and the plans beside it, in view without scrolling. */}
          <div className="lg:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-x-12">
            <section aria-labelledby="premium-includes" className="mt-section lg:col-start-1 lg:row-start-1 lg:mt-0">
              <h2 id="premium-includes" className="eyebrow">
                What Premium adds
              </h2>
              <ul className="mt-3 space-y-3">
                {PREMIUM_BENEFITS.map((b, i) => {
                  const Icon = BENEFIT_ICONS[i] ?? Check;
                  return (
                    <li key={b.title} className="flex gap-3.5">
                      <span aria-hidden className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-wash text-sage-deep">
                        <Icon size={16} />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium text-ink">{b.title}</span>
                        <span className="block text-body-sm leading-relaxed text-muted">{b.detail}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <div className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              {demo && <DemoNotice />}
              <section aria-labelledby={planLegendId} className="card mt-4 p-card">
                <h2 id={planLegendId} className="font-serif text-title leading-tight text-forest">
                  Choose a plan
                </h2>
                <div role="radiogroup" aria-labelledby={planLegendId} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <PlanOption plan="monthly" selected={plan === 'monthly'} onSelect={setPlan} note="Billed every month. Cancel any time." />
                  <PlanOption
                    plan="yearly"
                    selected={plan === 'yearly'}
                    onSelect={setPlan}
                    note={`${formatPounds(yearlyPerMonth())} a month, billed once a year. Save ${formatPounds(yearlySaving())} a year compared with monthly.`}
                  />
                </div>

                <button
                  type="button"
                  className="btn-primary mt-5 min-h-12 w-full aria-disabled:cursor-wait aria-disabled:opacity-70"
                  onClick={buy}
                  aria-disabled={busy || undefined}
                  aria-describedby="premium-terms"
                  data-paywall-buy
                >
                  {purchase.state === 'pending' ? pendingLabel : demo ? 'Try Premium free (demo)' : `Subscribe for ${planPrice(plan)}`}
                </button>

                <div aria-live="polite" data-paywall-live="purchase">
                  {purchase.state === 'pending' && <p className="sr-only">{pendingLabel}</p>}
                  {purchase.state === 'cancelled' && (
                    <p className="mt-3 text-body-sm text-muted" data-paywall-status="cancelled">
                      Nothing changed and nothing was charged. Premium is here whenever you’d like it.
                    </p>
                  )}
                </div>
                {purchase.state === 'failed' && (
                  <p role="alert" className="mt-3 rounded-xl border border-clay/30 bg-clay/5 px-4 py-3 text-body-sm text-ink" data-paywall-status="failed">
                    {purchase.message}
                  </p>
                )}

                <p id="premium-terms" className="mt-4 text-caption leading-relaxed text-muted">
                  {demo
                    ? 'Demo: no payment is taken. Premium turns on for this device only, and you can end it in Settings\u00a0› Premium.'
                    : `${planPrice(plan)}, including VAT. Renews automatically until you cancel. Cancel any time in Settings\u00a0› Premium; Premium stays until the end of the period you’ve paid for. You’ll see the full terms, and your right to cancel, before you pay.`}
                </p>
              </section>
            </div>

            <div className="lg:col-start-1 lg:row-start-2">
              <section aria-labelledby="free-forever" className="mt-section">
                <h2 id="free-forever" className="eyebrow">
                  Free, always
                </h2>
                <ul className="mt-3 space-y-2 text-body-sm text-ink">
                  {FREE_FOREVER.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <Check size={16} className="mt-1 shrink-0 text-sage-deep" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-body-sm leading-relaxed text-muted">Your journal and everything you write are yours. They’re never locked, whatever your plan.</p>
              </section>

              <section aria-labelledby="restore-heading" className="mt-section border-t border-line pt-6">
                <h2 id="restore-heading" className="font-medium text-ink">
                  Already have Premium?
                </h2>
                <p className="mt-1 text-body-sm text-muted">Restore it on this device.</p>
                <button
                  type="button"
                  className="btn-quiet mt-3 aria-disabled:cursor-wait aria-disabled:opacity-70"
                  onClick={restorePurchases}
                  aria-disabled={busy || undefined}
                  data-paywall-restore
                >
                  <RotateCcw size={16} aria-hidden />
                  {restore.state === 'pending' ? 'Restoring…' : 'Restore purchases'}
                </button>
                <div aria-live="polite" data-paywall-live="restore">
                  {restore.state === 'pending' && <p className="sr-only">Restoring…</p>}
                  {restore.state === 'nothing' && (
                    <p className="mt-3 text-body-sm text-muted" data-paywall-status="nothing">
                      No Premium purchase was found{demo ? ' on this device' : ''}. If you think that’s wrong, try again in a moment.
                    </p>
                  )}
                </div>
                {restore.state === 'failed' && (
                  <p role="alert" className="mt-3 rounded-xl border border-clay/30 bg-clay/5 px-4 py-3 text-body-sm text-ink">
                    {restore.message}
                  </p>
                )}
              </section>

              {import.meta.env.DEV && demo && <DemoOutcomePicker className="mt-8" />}

              <div className="mt-8 flex justify-center lg:justify-start">
                <button type="button" onClick={close} className="inline-flex min-h-11 items-center rounded-full px-4 text-body-sm font-medium text-muted hover:text-forest lg:-ml-4">
                  Not now
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function DemoNotice() {
  return (
    <div className="mt-section flex gap-3 rounded-2xl border border-dashed lg:mt-0 border-line-strong bg-cream/60 px-card py-3.5 text-body-sm leading-relaxed text-ink" data-demo-notice>
      <span className="mt-0.5 h-fit shrink-0 rounded-full bg-forest px-2 py-0.5 text-micro font-semibold uppercase tracking-wide text-cream">Demo</span>
      <p>
        Payments aren’t set up yet. Choosing a plan turns on Premium on this device for free, so you can try it. Nothing is charged and no card is asked for.
      </p>
    </div>
  );
}

function PlanOption({ plan, selected, onSelect, note }: { plan: Plan; selected: boolean; onSelect: (plan: Plan) => void; note: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(plan)}
      onKeyDown={(e) => {
        const target: Plan | null = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)
          ? plan === 'monthly'
            ? 'yearly'
            : 'monthly'
          : e.key === 'Home'
            ? PLANS[0]!
            : e.key === 'End'
              ? PLANS[PLANS.length - 1]!
              : null;
        if (!target) return;
        e.preventDefault();
        onSelect(target);
        (e.currentTarget.parentElement?.querySelector(`[data-plan="${target}"]`) as HTMLElement | null)?.focus();
      }}
      tabIndex={selected ? 0 : -1}
      data-plan={plan}
      className={`flex min-h-24 flex-col items-start gap-1 rounded-2xl border px-4 py-3.5 text-left transition-[border-color,background-color,box-shadow] duration-[var(--motion-quick)] ease-calm ${
        selected ? 'border-forest bg-sage-wash/50 shadow-[0_0_0_1px_var(--color-forest)]' : 'border-line-strong bg-paper hover:border-forest/50'
      }`}
    >
      <span className="flex w-full items-center justify-between gap-2">
        <span className="font-medium text-ink">{PLAN_LABELS[plan]}</span>
        <span
          aria-hidden
          className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${selected ? 'border-forest bg-forest text-cream' : 'border-line-strong'}`}
        >
          {selected && <Check size={16} strokeWidth={3} />}
        </span>
      </span>
      <span className="font-serif text-title leading-tight text-forest">{planPrice(plan)}</span>
      <span className="text-body-sm leading-snug text-muted">{note}</span>
    </button>
  );
}

function PremiumOn({
  justUnlocked,
  plan,
  demo,
  headingRef,
  onContinue,
}: {
  justUnlocked: boolean;
  plan: Plan | undefined;
  demo: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onContinue: () => void;
}) {
  return (
    <section aria-labelledby="premium-on" data-premium-on>
      <span aria-hidden className="flex h-14 w-14 items-center justify-center rounded-full bg-sage-wash text-sage-deep animate-pop">
        <CircleCheck size={28} />
      </span>
      <h1 id="premium-on" ref={headingRef} tabIndex={-1} className="mt-5 pr-12 font-serif text-display leading-tight tracking-[-0.015em] text-forest outline-none md:text-display-lg">
        {justUnlocked ? 'Premium is on' : 'You have Premium'}
      </h1>
      <p className="mt-2 max-w-prose text-ui leading-relaxed text-muted">
        {plan ? `${PLAN_LABELS[plan]} plan` : 'Premium'}
        {demo ? ', as a demo on this device. Nothing was charged.' : '.'} Everything below is open now.
      </p>
      <ul className="mt-6 space-y-2.5">
        {PREMIUM_BENEFITS.map((b) => (
          <li key={b.title} className="flex gap-2.5 text-ink">
            <Check size={16} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
            {b.title}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" className="btn-primary min-h-12 sm:min-w-44" onClick={onContinue}>
          Continue
        </button>
        <Link to="/settings#premium" className="btn-quiet min-h-12">
          Manage in Settings
        </Link>
      </div>
    </section>
  );
}

