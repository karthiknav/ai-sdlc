import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { SlotProps } from '@/features/types'
import { formatMoney } from '@/shared/format'
import { useQuery } from '@/shared/hooks/useQuery'
import { Button, Card, EmptyState, ErrorMessage, ProgressBar } from '@/shared/ui'
import { listGoals } from './api'
import { GoalDialog } from './dialogs'
import { GoalCard } from './GoalCard'

/** Top goals at a glance, on the dashboard. */
export function GoalsWidget() {
  const goals = useQuery('goals', () => listGoals())
  const open = (goals.data ?? []).filter((g) => !g.completed).slice(0, 3)
  return (
    <Card title="Savings goals" actions={<Link to="/goals">All goals</Link>}>
      <ErrorMessage error={goals.error} />
      {goals.data && open.length === 0 && <p className="muted">No goals in progress.</p>}
      <div className="stack">
        {open.map((g) => (
          <div key={g.id} className="stack-sm">
            <div className="row nowrap" style={{ justifyContent: 'space-between' }}>
              <strong style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.name}</strong>
              <span className="muted" style={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.82rem' }}>
                {formatMoney(g.savedAmount, g.currency)} / {formatMoney(g.targetAmount, g.currency)}
              </span>
            </div>
            <ProgressBar label={`${g.name} progress`} value={g.percent} />
          </div>
        ))}
      </div>
    </Card>
  )
}

/** The goals reserved on one account, on its page. */
export function AccountGoals({ accountId }: SlotProps['account.sections']) {
  const goals = useQuery(`goals:account:${accountId}`, () => listGoals(accountId))
  const [creating, setCreating] = useState(false)
  return (
    <Card title="Goals" actions={<Button size="sm" icon="plus" onClick={() => setCreating(true)}>New goal</Button>}>
      <ErrorMessage error={goals.error} />
      {goals.data?.length === 0 && <EmptyState icon="target" title="No goals on this account">Reserve part of the balance for something specific.</EmptyState>}
      <div className="grid auto-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(21rem, 1fr))' }}>
        {goals.data?.map((g) => <GoalCard key={g.id} goal={g} />)}
      </div>
      {creating && <GoalDialog accountId={accountId} onClose={() => setCreating(false)} onDone={() => setCreating(false)} />}
    </Card>
  )
}
