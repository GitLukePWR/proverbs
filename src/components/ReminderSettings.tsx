import { BellRing, CalendarPlus, Info } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { formatReminderTime, isReminderTime } from '../domain/reminders';
import { useReminderControls } from '../hooks/useReminders';
import { useToast } from './Toast';

/** An on/off switch with a visible label, at least 44px tall. */
export function Switch({ checked, onChange, labelledBy, describedBy, disabled }: { checked: boolean; onChange: (next: boolean) => void; labelledBy: string; describedBy?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group inline-flex min-h-11 min-w-14 shrink-0 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span
        aria-hidden
        className={`relative inline-flex h-7 w-12 items-center rounded-full border transition-colors duration-200 ease-calm ${
          checked ? 'border-forest bg-forest' : 'border-line-strong bg-cream group-hover:border-muted'
        }`}
      >
        <span
          className={`absolute left-0.5 h-[1.375rem] w-[1.375rem] rounded-full shadow-sm transition-transform duration-200 ease-calm motion-reduce:transition-none ${
            checked ? 'translate-x-5 bg-cream' : 'translate-x-0 bg-muted'
          }`}
        />
      </span>
    </button>
  );
}

function Note({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <p id={id} className="flex gap-2.5 rounded-xl bg-sage-wash/60 px-4 py-3 text-body-sm text-ink">
      <Info size={16} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/**
 * Settings › Reminders: a time, a daily notification while Wize is open or
 * installed, and a calendar file that works everywhere. Says plainly what
 * each does and where it stops.
 */
export function ReminderSettings() {
  const { reminders, permission, active, turnOn, turnOff, setTime, downloadCalendar } = useReminderControls();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [justDenied, setJustDenied] = useState(false);
  const timeId = useId();
  const labelId = useId();
  const hintId = useId();
  const stateId = useId();
  const time = formatReminderTime(reminders.time);

  const toggle = async (next: boolean) => {
    try {
      if (!next) {
        turnOff();
        return;
      }
      setAsking(true);
      const result = await turnOn();
      setJustDenied(result === 'denied');
      if (result === 'on') toast(`Daily reminder on for ${time}`);
    } catch {
      toast('Could not save reminder setting');
    } finally {
      setAsking(false);
    }
  };

  const download = () => {
    try {
      downloadCalendar();
      toast('Calendar file downloaded. Open it to add the reminder.');
    } catch {
      toast('Could not create the calendar file');
    }
  };

  const unsupported = permission === 'unsupported';
  const denied = permission === 'denied';

  return (
    <>
      <p>Wize can nudge you once a day, at a time that suits you. Use either way, or both. Neither one includes anything from your journal.</p>

      <label className="block" htmlFor={timeId}>
        <span className="mb-2 block text-body-sm font-medium text-ink">Reminder time</span>
        <input
          id={timeId}
          type="time"
          className="field w-full max-w-40 py-2.5"
          value={reminders.time}
          required
          onChange={(e) => {
            if (!isReminderTime(e.target.value)) return;
            try {
              setTime(e.target.value);
            } catch {
              toast('Could not save reminder time');
            }
          }}
        />
      </label>

      <div className="space-y-3 border-t border-line pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id={labelId} className="flex items-center gap-2 text-body-sm font-medium text-ink">
              <BellRing size={16} className="text-sage-deep" aria-hidden /> Daily notification
            </h2>
            <p id={hintId} className="mt-1 text-caption">
              Shown at {time} while Wize is open in a tab, or installed and running. Browsers can’t show it when Wize is closed. It waits while you’re using
              Wize, and stays quiet if you’ve already practised that day.
            </p>
          </div>
          {/* Always possible to turn off; turning on needs a browser that can notify. */}
          <Switch
            checked={reminders.enabled}
            onChange={(next) => void toggle(next)}
            labelledBy={labelId}
            describedBy={hintId}
            disabled={asking || (!reminders.enabled && (unsupported || denied))}
          />
        </div>
        <div aria-live="polite" id={stateId}>
          {unsupported && <Note>This browser can’t show notifications from Wize. A calendar reminder, below, works instead, even when Wize is closed.</Note>}
          {denied && (
            <Note>
              {justDenied ? 'Notifications weren’t allowed, and that’s fine.' : 'Notifications are turned off for Wize in this browser.'} To use them, allow
              notifications for this site in your browser’s settings, then come back. Or add a calendar reminder below, which works even when Wize is closed.
            </Note>
          )}
          {permission === 'default' && reminders.enabled && (
            <Note>
              Reminders are on, but this browser hasn’t allowed notifications yet.{' '}
              <button type="button" className="inline-flex min-h-11 items-center font-medium text-forest underline underline-offset-2" onClick={() => void toggle(true)}>
                Allow notifications
              </button>
            </Note>
          )}
        </div>
        {active && <p className="text-body-sm text-ink">On: a reminder at {time} each day.</p>}
      </div>

      <div className="space-y-3 border-t border-line pt-4">
        <h2 className="flex items-center gap-2 text-body-sm font-medium text-ink">
          <CalendarPlus size={16} className="text-sage-deep" aria-hidden /> Calendar reminder
        </h2>
        <p className="text-caption">
          Downloads a small calendar file with an event at {time} every day. Open it to add it to your calendar app (Apple, Google or Outlook). Your calendar then
          reminds you even when Wize is closed. To change the time later, add a new file and remove the old event.
        </p>
        <button type="button" className="btn-quiet" onClick={download}>
          <CalendarPlus size={16} aria-hidden /> Add to calendar
        </button>
      </div>
    </>
  );
}
