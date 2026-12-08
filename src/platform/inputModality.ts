/**
 * Whether the user's last interaction was the keyboard (rather than a
 * pointer: mouse, touch or pen). Focus that arrives by keyboard (Tab, or
 * Enter on Back, which hands focus back to the profile button) is what a
 * focus ring is for; focus left behind by a tap or a click is not. The same
 * heuristic browsers use for :focus-visible, kept here so it can be read at
 * any moment and works where :focus-visible can't be queried.
 */
let keyboard = false;
let listening = false;

const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock']);

function listen(): void {
  if (listening || typeof document === 'undefined') return;
  listening = true;
  document.addEventListener(
    'keydown',
    (event) => {
      if (!MODIFIERS.has(event.key) && !event.metaKey && !event.ctrlKey && !event.altKey) keyboard = true;
    },
    true,
  );
  const pointer = () => {
    keyboard = false;
  };
  document.addEventListener('pointerdown', pointer, true);
  document.addEventListener('mousedown', pointer, true);
  document.addEventListener('touchstart', pointer, { capture: true, passive: true });
}

/** Start following input modality (idempotent). */
export function trackInputModality(): void {
  listen();
}

export function lastInputWasKeyboard(): boolean {
  listen();
  return keyboard;
}
