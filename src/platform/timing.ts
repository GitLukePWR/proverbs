/** Milliseconds since the page started loading (0 where unknown). */
export function msSincePageStart(): number {
  return typeof performance !== 'undefined' ? performance.now() : 0;
}
