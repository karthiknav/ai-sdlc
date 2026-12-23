import { useId, useState } from 'react'
import { formatCompact } from '@/shared/format'
import { niceScale } from './scale'

export interface TrendSeries {
  name: string
  color: string
}

export interface TrendPoint {
  label: string
  values: number[]
}

const W = 720
const H = 260
const PAD = { top: 12, right: 12, bottom: 28, left: 46 }

/**
 * Line chart with a soft area under each line, a hover crosshair and tooltip.
 * Also renders a visually hidden table so the data is available without the picture.
 */
export function TrendChart({
  title,
  series,
  points,
  format,
}: {
  title: string
  series: TrendSeries[]
  points: TrendPoint[]
  format: (value: number) => string
}) {
  const uid = useId()
  const [hover, setHover] = useState<number | null>(null)
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const { max, ticks } = niceScale(Math.max(0, ...points.flatMap((p) => p.values)))
  const x = (i: number) => PAD.left + (points.length <= 1 ? innerW / 2 : (i / (points.length - 1)) * innerW)
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH

  const line = (s: number) => points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.values[s]).toFixed(1)}`).join(' ')
  const area = (s: number) => `${line(s)} L${x(points.length - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`
  const labelEvery = Math.max(1, Math.ceil(points.length / 7))

  function onMove(event: React.MouseEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const px = ((event.clientX - box.left) / box.width) * W
    const index = Math.round(((px - PAD.left) / innerW) * (points.length - 1))
    setHover(Math.max(0, Math.min(points.length - 1, index)))
  }

  const active = hover === null ? null : points[hover]

  return (
    <div className="chart">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={title}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.name} id={`${uid}-g${i}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" style={{ stopColor: s.color, stopOpacity: 0.22 }} />
              <stop offset="100%" style={{ stopColor: s.color, stopOpacity: 0 }} />
            </linearGradient>
          ))}
        </defs>
        <g className="axis">
          {ticks.map((t) => (
            <g key={t}>
              <line className={t === 0 ? 'baseline' : 'grid-line'} x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
              <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end">
                {formatCompact(t)}
              </text>
            </g>
          ))}
          {points.map((p, i) =>
            i % labelEvery === 0 ? (
              <text key={p.label + i} x={x(i)} y={H - 8} textAnchor="middle">
                {p.label}
              </text>
            ) : null,
          )}
        </g>
        {series.map((s, i) => (
          <g key={s.name}>
            <path d={area(i)} fill={`url(#${uid}-g${i})`} />
            <path d={line(i)} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" style={{ stroke: s.color }} />
          </g>
        ))}
        {hover !== null && active && (
          <g>
            <line className="crosshair" x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} />
            {series.map((s, i) => (
              <circle key={s.name} cx={x(hover)} cy={y(active.values[i])} r={4.5} strokeWidth={2} style={{ fill: s.color, stroke: 'var(--surface)' }} />
            ))}
          </g>
        )}
      </svg>
      {hover !== null && active && (
        <div className="chart-tooltip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(Math.min(...active.values.map(y)) / H) * 100}%` }}>
          <div className="t-title">{active.label}</div>
          {series.map((s, i) => (
            <div className="t-row" key={s.name}>
              <span>
                <i className="swatch" style={{ background: s.color }} />
                {s.name}
              </span>
              <strong>{format(active.values[i])}</strong>
            </div>
          ))}
        </div>
      )}
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th>Date</th>
            {series.map((s) => (
              <th key={s.name}>{s.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.label}>
              <td>{p.label}</td>
              {p.values.map((v, i) => (
                <td key={i}>{format(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
