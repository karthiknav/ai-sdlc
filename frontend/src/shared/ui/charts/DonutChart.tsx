import { OTHER_COLOR, seriesColor } from './scale'

export interface Slice {
  label: string
  value: number
}

/** Keeps the largest `keep` slices and folds the rest into "Other", so colours never repeat. */
export function foldSlices(slices: Slice[], keep = 7): Slice[] {
  const sorted = [...slices].sort((a, b) => b.value - a.value)
  if (sorted.length <= keep + 1) return sorted
  const rest = sorted.slice(keep).reduce((sum, s) => sum + s.value, 0)
  return [...sorted.slice(0, keep), { label: 'Other', value: rest }]
}

const colorFor = (slice: Slice, index: number) => (slice.label === 'Other' ? OTHER_COLOR : seriesColor(index + 1))

/** Share-of-total ring with a legend that lists every value (the legend doubles as the table view). */
export function DonutChart({
  title,
  slices,
  format,
  centerLabel = 'Total',
}: {
  title: string
  slices: Slice[]
  format: (value: number) => string
  centerLabel?: string
}) {
  const total = slices.reduce((sum, s) => sum + s.value, 0)
  const R = 52
  const C = 2 * Math.PI * R
  const GAP = slices.length > 1 ? 2 : 0
  let offset = 0

  return (
    <div className="donut-layout">
      <svg viewBox="0 0 140 140" role="img" aria-label={title} width="176" height="176">
        <circle cx="70" cy="70" r={R} fill="none" strokeWidth="16" style={{ stroke: 'var(--surface-3)' }} />
        {total > 0 &&
          slices.map((slice, i) => {
            const length = (slice.value / total) * C
            const dash = Math.max(length - GAP, 0.5)
            const circle = (
              <circle
                key={slice.label}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                strokeWidth="16"
                strokeDasharray={`${dash} ${C - dash}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 70 70)"
                style={{ stroke: colorFor(slice, i) }}
              >
                <title>{`${slice.label}: ${format(slice.value)}`}</title>
              </circle>
            )
            offset += length
            return circle
          })}
        <text x="70" y="66" textAnchor="middle" className="donut-center">
          {centerLabel}
        </text>
        <text x="70" y="84" textAnchor="middle" className="donut-center-value">
          {format(total)}
        </text>
      </svg>
      <ul>
        {slices.map((slice, i) => (
          <li key={slice.label}>
            <i className="swatch" style={{ background: colorFor(slice, i) }} />
            <span className="name">{slice.label}</span>
            <span className="val">{format(slice.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
