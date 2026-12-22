/** Studies shown in Explore before "Show more", and added by each tap. */
export const LIST_PAGE = 20;

/** A tail this short is shown rather than folded, so "Show more" is never for a handful. */
export const LIST_TAIL = 5;

/** How many rows are asked for, from the address (`?show=60`): whole pages only, and never fewer than one. */
export function parseShown(value: string | null): number {
  const n = Number(value);
  return Number.isFinite(n) && n > LIST_PAGE ? Math.ceil(n / LIST_PAGE) * LIST_PAGE : LIST_PAGE;
}

/** How many of `total` rows to show when `asked` are asked for. */
export function shownCount(total: number, asked: number): number {
  return total - asked <= LIST_TAIL ? total : asked;
}
