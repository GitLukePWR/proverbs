import { ChevronRight, CircleCheck, RotateCcw, Settings2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { services } from '../../app/services';
import { DOWNGRADE_NOTE, PLAN_LABELS } from '../../domain/entitlement';
import { formatFullDate } from '../../domain/dates';
import { usePremium } from '../../hooks/usePremium';
import { RESTORE_FAILED } from '../../platform/entitlement/provider';
import { useToast } from '../Toast';

type Busy = null | 'restore' | 'manage';

export const PREMIUM_ENDED_MESSAGE = 'Premium has ended on this device. Everything you’ve done is kept.';

/**
 * Settings › Premium: the current plan, Restore purchases, and Manage
 * subscription (the provider's own page). The demo has no subscription to
 * manage, so instead of Manage it offers to end the demo, which shows the
 * free plan again without deleting anything.
 */
export function PremiumSettings() {
  const { premium, entitlement, demo } = usePremium();
  const toast = useToast();
  const [busy, setBusy] = useState<Busy>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const trialEnds = premium && entitlement.trial && entitlement.expiresAt ? formatFullDate(new Date(entitlement.expiresAt)) : null;
  const statusRef = useRef<HTMLDivElement>(null);

  const restore = async () => {
    setBusy('restore');
    setMessage(null);
    try {
      const outcome = await services.entitlement.restore();
      if (outcome.status === 'restored') toast('Premium restored');
      else if (outcome.status === 'nothing') setMessage(`No Premium purchase was found${demo ? ' on this device' : ''}.`);
      else setMessage(outcome.message);
    } catch {
      setMessage(RESTORE_FAILED);
    } finally {
      setBusy(null);
    }
  };

  const manage = async () => {
    setBusy('manage');
    setMessage(null);
    try {
      const outcome = await services.entitlement.manage();
      if (outcome.status !== 'opened') setMessage(outcome.message);
    } catch {
      setMessage('Couldn’t open subscription settings just now. Please try again in a moment.');
    } finally {
      setBusy(null);
    }
  };

  const endDemo = () => {
    try {
      services.demoPayments?.end();
      if (trialEnds) services.setupLog.add({ name: 'trial_ended', how: 'cancelled' });
      setConfirmEnd(false);
      setMessage(null);
      toast(PREMIUM_ENDED_MESSAGE);
      // The confirm buttons are gone: keep focus on the plan, which now reads "Free plan".
      statusRef.current?.focus();
    } catch {
      toast('Couldn’t change that — browser storage is unavailable');
    }
  };

  return (
    <div className="space-y-4" data-premium-settings={premium ? 'premium' : 'free'}>
      <div ref={statusRef} tabIndex={-1} data-premium-status className="flex items-start gap-3 rounded-xl bg-sage-wash/60 px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-forest">
        {premium ? <CircleCheck size={20} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden /> : null}
        <p className="text-ink">
          {premium ? (
            <>
              <strong className="font-semibold">Wize Premium</strong>
              {entitlement.plan ? `, ${PLAN_LABELS[entitlement.plan].toLowerCase()} plan` : ''}
              {trialEnds ? `, free trial until ${trialEnds}` : demo ? ' (demo, on this device, free)' : ''}
            </>
          ) : (
            <>
              <strong className="font-semibold">Free plan.</strong> Everything you write and your daily practice are free, always.
            </>
          )}
        </p>
      </div>

      {demo && (
        <p className="text-caption">
          {trialEnds
            ? `Payments aren’t set up yet, so this is a preview: we have no card details, nothing renews and you can’t be charged. Premium turns itself off on ${trialEnds}, or you can end it now.`
            : 'Payments aren’t set up yet, so Premium here is a demo: it costs nothing and lives only on this device.'}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {!premium && (
          <Link to="/premium" className="btn-primary gap-1">
            See Premium <ChevronRight size={16} aria-hidden />
          </Link>
        )}
        {premium && !demo && (
          <button type="button" className="btn-quiet gap-1.5" onClick={manage} disabled={busy !== null}>
            <Settings2 size={16} aria-hidden /> {busy === 'manage' ? 'Opening…' : 'Manage subscription'}
          </button>
        )}
        <button type="button" className="btn-quiet gap-1.5" onClick={restore} disabled={busy !== null}>
          <RotateCcw size={16} aria-hidden /> {busy === 'restore' ? 'Restoring…' : 'Restore purchases'}
        </button>
      </div>

      <div aria-live="polite" className="empty:hidden">
        {message && <p className="text-body-sm text-ink" data-premium-message>{message}</p>}
      </div>

      {premium && demo && services.demoPayments && (
        confirmEnd ? (
          <div role="alertdialog" aria-labelledby="end-demo" className="space-y-3">
            <p id="end-demo" className="text-ink">
              {trialEnds ? 'End your free trial now?' : 'End demo Premium on this device?'} Nothing you’ve done is deleted; the free limits apply again.{trialEnds ? ' The trial can’t be started a second time.' : ''}
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-quiet" onClick={() => setConfirmEnd(false)} autoFocus>
                Keep Premium
              </button>
              <button type="button" className="btn-primary" onClick={endDemo}>
                End Premium
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="inline-flex min-h-11 items-center gap-2 text-body-sm text-forest hover:underline" onClick={() => setConfirmEnd(true)}>
            {trialEnds ? 'End the free trial now' : 'End demo Premium on this device'}
          </button>
        )
      )}

      <p className="text-caption">{DOWNGRADE_NOTE}</p>
    </div>
  );
}
