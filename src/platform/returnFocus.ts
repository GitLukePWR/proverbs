/**
 * Where focus goes after a Back. A full page records the control that
 * opened it (by id) just before going back; the screen it returns to takes
 * the record once rendered and focuses that control, so keyboard and
 * screen-reader users land where they were (for example on the profile
 * button).
 */
let pending: string | null = null;

export function setReturnFocus(id: string | null): void {
  pending = id;
}

/** Focus the recorded control if it is on screen now. Clears the record either way. Returns whether it focused. */
export function restoreReturnFocus(): boolean {
  const id = pending;
  pending = null;
  if (!id) return false;
  const el = document.getElementById(id);
  if (!el) return false;
  el.focus({ preventScroll: true });
  return true;
}
