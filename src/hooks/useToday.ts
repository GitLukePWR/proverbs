import { useEffect, useState } from 'react';
import { addDays, fromDateKey, toDateKey } from '../domain/dates';
import { type DayPart, dayPartAt, nextDayPart } from '../domain/greeting';
import type { DateKey } from '../domain/types';

/** A value read from the clock, refreshed when it next changes and when the app regains focus. */
function useClock<T extends string>(read: (now: Date) => T, nextChange: (now: Date) => Date): T {
  const [value, setValue] = useState(() => read(new Date()));
  useEffect(() => {
    const refresh = () => setValue(read(new Date()));
    let timer: number;
    // Always set again, even when the value is the same: a device asleep past
    // several changes can wake to the same part of a later day.
    const wait = () => {
      const now = new Date();
      timer = window.setTimeout(
        () => {
          refresh();
          wait();
        },
        nextChange(now).getTime() - now.getTime() + 1000,
      );
    };
    wait();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [read, nextChange]);
  return value;
}

const nextMidnight = (now: Date) => fromDateKey(addDays(toDateKey(now), 1));

/** Today's local date key, refreshed at midnight and when the app regains focus. */
export function useToday(): DateKey {
  return useClock(toDateKey, nextMidnight);
}

/** The part of the day it is now, for the greeting; it moves on by itself, as today does. */
export function useDayPart(): DayPart {
  return useClock(dayPartAt, nextDayPart);
}
