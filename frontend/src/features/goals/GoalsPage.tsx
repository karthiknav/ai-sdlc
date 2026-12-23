import { useSearchParams } from 'react-router-dom'
import { accountName, useAccounts } from '@/features/accounts'
import { formatMoney } from '@/shared/format'
import { useQuery } from '@/shared/hooks/useQuery'
import { Button, Card, EmptyState, ErrorMessage, PageHeader, SkeletonRows, Stat } from '@/shared/ui'
import { listGoals } from './api'
import { GoalDialog } from './dialogs'
import { GoalCard } from './GoalCard'

export function GoalsPage() {
  const goals = useQuery('goals', () => listGoals())
  const accounts = useAccounts()
  const [params, setParams] = useSearchParams()
  const names = new Map((accounts.data ?? []).map((a) => [a.id, accountName(a)]))
  const all = goals.data ?? []
  const closeDialog = () => setParams({}, { replace: true })
  const currencies = [...new Set(all.map((g) => g.currency))].sort()

  return (
    <>
      <PageHeader
        title="Goals"
        description="Reserve part of an account's balance for something you are saving towards."
        actions={<Button variant="primary" icon="plus" onClick={() => setParams({ new: '1' })}>New goal</Button>}
      />
      <ErrorMessage error={goals.error} />
      {!goals.data && goals.loading && <SkeletonRows rows={3} />}
      {goals.data && all.length === 0 && (
        <Card>
          <EmptyState icon="target" title="No goals yet" action={<Button variant="primary" onClick={() => setParams({ new: '1' })}>Create a goal</Button>}>
            Name what you are saving for, set a target and watch the ring fill.
          </EmptyState>
        </Card>
      )}
      {all.length > 0 && (
        <div className="grid cols-4" style={{ marginBottom: '1rem' }}>
          <Stat label="Goals" icon="target" value={all.length} foot={`${all.filter((g) => g.completed).length} reached`} />
          {currencies.slice(0, 3).map((c) => (
            <Stat key={c} label={`Saved in ${c}`} icon="wallet" value={formatMoney(all.filter((g) => g.currency === c).reduce((s, g) => s + g.savedAmount, 0), c)} foot={`of ${formatMoney(all.filter((g) => g.currency === c).reduce((s, g) => s + g.targetAmount, 0), c)}`} />
          ))}
        </div>
      )}
      <div className="grid auto-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(22rem, 1fr))' }}>
        {all.map((goal) => (
          <GoalCard key={goal.id} goal={goal} accountLabel={names.get(goal.accountId)} />
        ))}
      </div>
      {params.get('new') === '1' && <GoalDialog onClose={closeDialog} onDone={closeDialog} />}
    </>
  )
}
