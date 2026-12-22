/**
 * The name Wize calls the user by. Optional, kept on this device only, and
 * everything reads well without it. Pure rules: no React, no browser APIs.
 */

/** Room for a long first name or two short ones, and still one or two lines beside the day's arrows. */
export const MAX_NAME_LENGTH = 30;

/** Tidy what was typed or read from storage: one line, single spaces, at most MAX_NAME_LENGTH characters. Null when nothing is left. */
export function sanitizeName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  // Control and direction-override characters could break the line they sit in.
  const tidy = value.replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, ' ').replace(/\s+/g, ' ').trim();
  // Nothing but characters that draw nothing (a pasted zero-width space) is no name.
  if (!/[^\p{Default_Ignorable_Code_Point}\s]/u.test(tidy)) return null;
  // By code point, so an accent pair or emoji is never cut in half.
  return [...tidy].slice(0, MAX_NAME_LENGTH).join('').trim() || null;
}
