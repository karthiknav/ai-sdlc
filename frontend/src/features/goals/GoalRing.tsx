/** Circular progress with the percentage in the middle. */
export function GoalRing({ percent, done, label }: { percent: number; done?: boolean; label: string }) {
  const R = 18
  const C = 2 * Math.PI * R
  return (
    <div className="goal-ring" role="img" aria-label={`${label}: ${percent}%`}>
      <svg viewBox="0 0 44 44">
        <circle cx="22" cy="22" r={R} fill="none" strokeWidth="5" style={{ stroke: 'var(--surface-3)' }} />
        <circle
          cx="22"
          cy="22"
          r={R}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${(percent / 100) * C} ${C}`}
          style={{ stroke: done ? 'var(--success)' : 'var(--primary)', transition: 'stroke-dasharray 0.4s' }}
        />
      </svg>
      <span className="ring-label">{percent}%</span>
    </div>
  )
}
