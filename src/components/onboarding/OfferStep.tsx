import { Check } from 'lucide-react';
import { useId, useState, type RefObject } from 'react';
import { Link } from 'react-router';
import { formatFullDate } from '../../domain/dates';
import { formatPounds, type OfferForm, type OfferLinks, type Plan, planPrice, PRICES, TRIAL_DAYS, trialEnd, trialReminder, yearlyPerMonth } from '../../domain/entitlement';
import { ActionBar } from '../ActionBar';
import { ChoiceCards } from '../PracticeChoices';
import { once, StepPage } from './SetupFrame';

const BENEFITS = ['Every lesson open, as many as you like', 'Review without a daily limit, weakest proverbs first', 'Up to 3 streak freezes for busy weeks'];

interface Props {
  form: OfferForm;
  /** Pages a paid trial must link to. */
  links: OfferLinks | null;
  /** The line that ties the offer to what was chosen. */
  line: string;
  /** When this was opened: every date shown is counted from it. */
  now: Date;
  busy: boolean;
  /** What went wrong, if the last try did. */
  problem: string | null;
  onTrial: (plan: Plan) => void;
  onFree: () => void;
  onRestore: () => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

/**
 * The last step: try Premium, or carry on with Free. Both buttons are the
 * same size and always in view, and nothing here hurries anyone.
 *
 * - `preview`: no payment exists, so none is implied. Premium for 14 days,
 *   then it turns itself off.
 * - `paid`: a real trial that becomes a subscription. It says when the
 *   reminder comes, when money is taken and how to cancel, before it starts.
 *   It is only shown once payments are real (`offerForm`).
 */
export function OfferStep(props: Props) {
  const { form, line, busy, problem, onTrial, onFree, headingRef } = props;
  const [plan, setPlan] = useState<Plan>('monthly');
  const start = form === 'paid' ? `Start ${TRIAL_DAYS}-day free trial` : `Try Premium for ${TRIAL_DAYS} days`;
  return (
    <StepPage stage="offer" title={form === 'paid' ? `Try Premium free for ${TRIAL_DAYS} days` : 'Want to go further than one a day?'} intro={line} headingRef={headingRef}>
      {/* What it costs and when it ends comes first, so it is in view beside the buttons on a small phone. */}
      {form === 'paid' ? <PaidTerms {...props} plan={plan} onPlan={setPlan} /> : <PreviewTerms now={props.now} />}
      <ul className="mt-5 space-y-2">
        {BENEFITS.map((b) => (
          <li key={b} className="flex gap-2.5 text-ui text-ink">
            <Check size={16} className="mt-1 shrink-0 text-sage-deep" aria-hidden /> {b}
          </li>
        ))}
      </ul>
      {problem && (
        <p role="alert" className="mt-4 rounded-xl border border-line-strong bg-paper px-4 py-3 text-body-sm text-ink" data-offer-problem>
          {problem}
        </p>
      )}
      <p className="mt-5 text-body-sm leading-relaxed text-muted text-pretty">Free keeps today’s session, your journal, every chapter and every journey.</p>
      <ActionBar inlineClassName="mt-8 grid gap-3 sm:grid-cols-2">
        <button type="button" className="btn-primary min-h-12 w-full text-ui aria-disabled:cursor-wait aria-disabled:opacity-70" aria-disabled={busy || undefined} onClick={once(() => !busy && onTrial(plan))}>
          {busy ? 'Turning on Premium…' : start}
        </button>
        <button type="button" className="btn-quiet min-h-12 w-full border-forest text-ui aria-disabled:cursor-wait aria-disabled:opacity-70" aria-disabled={busy || undefined} onClick={once(() => !busy && onFree())}>
          Continue with Free
        </button>
      </ActionBar>
    </StepPage>
  );
}

function PreviewTerms({ now }: { now: Date }) {
  return (
    <div className="card p-card" data-offer-terms="preview">
      <h2 className="font-serif text-title leading-tight text-forest">Try Premium free for {TRIAL_DAYS} days</h2>
      <p className="mt-2 text-ui leading-relaxed text-ink text-pretty">This is a preview. We don’t take card details, nothing renews and you can’t be charged.</p>
      <p className="mt-2 text-ui leading-relaxed text-ink text-pretty">
        Premium turns itself off on <strong className="font-semibold">{formatFullDate(trialEnd(now))}</strong>. You can end it sooner in Settings.
      </p>
      <p className="mt-3 text-body-sm leading-relaxed text-muted">
        We plan to charge {planPrice('monthly')} or {planPrice('yearly')}.
      </p>
    </div>
  );
}

function PaidTerms({ now, plan, onPlan, links, busy, onRestore }: Props & { plan: Plan; onPlan: (plan: Plan) => void }) {
  const price = formatPounds(PRICES[plan]);
  const ends = formatFullDate(trialEnd(now));
  const headingId = useId();
  return (
    <div data-offer-terms="paid">
      <ChoiceCards
        legend="After the trial"
        value={plan}
        onChange={onPlan}
        columns={2}
        large
        options={[
          { value: 'yearly', label: planPrice('yearly'), detail: `Works out at ${formatPounds(yearlyPerMonth())} a month.` },
          { value: 'monthly', label: planPrice('monthly'), detail: 'Billed every month.' },
        ]}
      />
      <section aria-labelledby={headingId} className="card mt-4 p-card">
        <h2 id={headingId} className="font-serif text-title leading-tight text-forest">
          What happens when
        </h2>
        <dl className="mt-3 space-y-3 text-ui leading-relaxed text-ink">
          <When day="Today">Premium opens. You pay nothing.</When>
          <When day={formatFullDate(trialReminder(now))}>We email you a reminder.</When>
          <When day={ends}>
            {price} is taken, then {price} every {plan === 'yearly' ? 'year' : 'month'} until you cancel.
          </When>
        </dl>
        <p className="mt-4 text-ui leading-relaxed text-ink">Cancel in Settings → Premium → Cancel. If you cancel before {ends}, you pay nothing.</p>
      </section>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 text-body-sm">
        {links && (
          <>
            <Link to={links.terms} className="inline-flex min-h-11 items-center font-medium text-forest underline-offset-2 hover:underline">
              Terms
            </Link>
            <Link to={links.privacy} className="inline-flex min-h-11 items-center font-medium text-forest underline-offset-2 hover:underline">
              Privacy
            </Link>
          </>
        )}
        <button type="button" onClick={once(() => !busy && onRestore())} className="inline-flex min-h-11 items-center font-medium text-forest underline-offset-2 hover:underline">
          Restore Premium
        </button>
      </p>
    </div>
  );
}

function When({ day, children }: { day: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-semibold">{day}</dt>
      <dd className="text-muted">{children}</dd>
    </div>
  );
}
