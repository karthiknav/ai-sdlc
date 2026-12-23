/**
 * A y-axis with round tick values: picks a step of 1, 2, 2.5, 5 or 10 times a power of ten
 * so that about four ticks cover `max`.
 */
export function niceScale(max: number, target = 4): { max: number; ticks: number[] } {
  if (max <= 0) return { max: 1, ticks: [0, 0.25, 0.5, 0.75, 1] }
  const raw = max / target
  const base = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 2.5, 5, 10].find((s) => raw <= s * base) ?? 10) * base
  const count = Math.ceil(max / step)
  return { max: step * count, ticks: Array.from({ length: count + 1 }, (_, i) => step * i) }
}

/** Series colour by fixed slot, never cycled: slot 1..8 map to the validated palette. */
export const seriesColor = (slot: number) => `var(--series-${Math.min(Math.max(slot, 1), 8)})`
export const OTHER_COLOR = 'var(--series-other)'
