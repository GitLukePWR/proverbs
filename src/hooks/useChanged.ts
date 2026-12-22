import { useState } from 'react';

/** Whether `value` has changed since the component appeared: motion is for changes, not for what was there on arrival. */
export function useChanged(value: unknown): boolean {
  const [seen, setSeen] = useState({ value, changed: false });
  if (seen.value === value) return seen.changed;
  setSeen({ value, changed: true });
  return true;
}
