/**
 * Which of `count` equal stretches of a pinned scroll `progress` (0..1) is in: a clamped floor.
 * Out-of-range, infinite and NaN input never yields an index outside 0..count-1.
 */
export function featureIndexFromProgress(progress: number, count: number): number {
  if (!(count >= 1)) return 0;
  const last = Math.floor(count) - 1;
  if (Number.isNaN(progress)) return 0;
  return Math.min(last, Math.max(0, Math.floor(progress * count)));
}
