import { BellRing, CalendarPlus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { services } from '../app/services';
import { formatReminderTime } from '../domain/reminders';
import { useReminderControls, type TurnOnResult } from '../hooks/useReminders';
import { usePreferences } from '../hooks/useStores';
import { useToast } from './Toast';

type Outcome = TurnOnResult | 'calendar' | 'dismissed';

/**
 * After a finished day, a one-time offer of a daily reminder: the moment
 * someone has just seen what a day with Wize is like. Asks for notification
 * permission only when "Remind me daily" is pressed. Answering, or "Not
 * now", closes the offer for good; Settings › Reminders is always there.
 */
export function ReminderOffer() {
  const { reminderOfferClosed } = usePreferences();
  const { reminders, permission, active, turnOn, downloadCalendar } = useReminderControls();
  const toast = useToast();
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [asking, setAsking] = useState(false);
  const status = useRef<HTMLDivElement>(null);
  const time = formatReminderTime(reminders.time);

  const close = () => {
    try {
      services.preferences.update({ reminderOfferClosed: true });
    } catch {
      // Not saved: the offer may show again next time, which is harmless.
    }
  };

  // The pressed button may have gone: keep focus in the offer, on what happened.
  useEffect(() => {
    if (outcome !== null) status.current?.focus();
  }, [outcome]);

  // Shown once, to someone who hasn't set reminders up. Stays for this visit to show how it went.
  if (outcome === null && (reminderOfferClosed || active)) return null;

  const canNotify = permission === 'default' || permission === 'granted';

  const remind = async () => {
    setAsking(true);
    try {
      const result = await turnOn();
      setOutcome(result);
      close();
    } catch {
      toast('Could not save reminder setting');
    } finally {
      setAsking(false);
    }
  };

  const calendar = () => {
    try {
      downloadCalendar();
      setOutcome('calendar');
      close();
    } catch {
      toast('Could not create the calendar file');
    }
  };

  return (
    <section aria-labelledby="reminder-offer" className="mt-6 rounded-2xl border border-line bg-cream/60 px-5 py-5 text-left">
      <h3 id="reminder-offer" className="flex items-center gap-2 font-serif text-title-sm text-forest">
        <BellRing size={20} className="text-sage-deep" aria-hidden /> A gentle reminder tomorrow?
      </h3>
      <div ref={status} tabIndex={-1} className="rounded-md">
        {outcome === null && (
          <p className="mt-1.5 text-body-sm text-muted">
            {canNotify
              ? `Wize can remind you each day at ${time} while it’s open or installed. Or add a daily reminder to your calendar, which works even when Wize is closed.`
              : `Add a daily reminder at ${time} to your calendar. It works even when Wize is closed.`}
          </p>
        )}
        {outcome === 'on' && <p className="mt-1.5 text-body-sm text-ink">Done. Wize will remind you at {time} while it’s open or installed.</p>}
        {outcome === 'calendar' && <p className="mt-1.5 text-body-sm text-ink">Calendar file downloaded. Open it to add the reminder to your calendar.</p>}
        {outcome === 'dismissed' && <p className="mt-1.5 text-body-sm text-ink">No problem. You can set up a reminder any time in Settings.</p>}
        {(outcome === 'denied' || outcome === 'unsupported') && (
          <p className="mt-1.5 text-body-sm text-ink">No notifications, and that’s fine. A calendar reminder works instead, even when Wize is closed.</p>
        )}
      </div>

      {outcome === null || outcome === 'denied' || outcome === 'unsupported' ? (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {outcome === null && canNotify && (
            <button type="button" className="btn-primary" onClick={() => void remind()} disabled={asking}>
              <BellRing size={16} aria-hidden /> Remind me daily
            </button>
          )}
          <button type="button" className={outcome === null && canNotify ? 'btn-quiet' : 'btn-primary'} onClick={calendar}>
            <CalendarPlus size={16} aria-hidden /> Add to calendar
          </button>
          {outcome === null && (
            <button
              type="button"
              className="btn text-muted hover:text-forest"
              onClick={() => {
                setOutcome('dismissed');
                close();
              }}
            >
              Not now
            </button>
          )}
        </div>
      ) : (
        <Link to="/settings#reminders" className="mt-2 inline-flex min-h-11 items-center text-body-sm font-medium text-forest underline-offset-2 hover:underline">
          {outcome === 'dismissed' ? 'Reminders in Settings' : 'Change the time in Settings'}
        </Link>
      )}
    </section>
  );
}
