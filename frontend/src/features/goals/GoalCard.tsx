import { useState } from 'react'
import { formatDate, formatMoney } from '@/shared/format'
import { useMutation } from '@/shared/hooks/useMutation'
import { Badge, Button, ConfirmDialog, useToast } from '@/shared/ui'
import { deleteGoal } from './api'
import { AmountDialog, GoalDialog } from './dialogs'
import { GoalRing } from './GoalRing'
import type { Goal } from './types'

function deadlineNote(goal: Goal): { text: string; tone: 'neutral' | 'warning' | 'danger' } | null {
  if (!goal.deadline || goal.completed) return null
  const days = Math.ceil((new Date(`${goal.deadline}T00:00:00`).getTime() - Date.now()) / 86400000)
  if (days < 0) return { text: `Overdue since ${formatDate(goal.deadline)}`, tone: 'danger' }
  if (days <= 14) return { text: `${days} day${days === 1 ? '' : 's'} left`, tone: 'warning' }
  return { text: `By ${formatDate(goal.deadline)}`, tone: 'neutral' }
}

export function GoalCard({ goal, accountLabel }: { goal: Goal; accountLabel?: string }) {
  const [dialog, setDialog] = useState<'add' | 'take' | 'edit' | 'delete' | null>(null)
  const toast = useToast()
  const remove = useMutation(async () => {
    await deleteGoal(goal.id)
    return true
  })
  const close = () => setDialog(null)
  const note = deadlineNote(goal)

  return (
    <div className="card" style={{ padding: '1.1rem 1.25rem' }}>
      <div className="row nowrap" style={{ alignItems: 'flex-start', gap: '1rem' }}>
        <GoalRing percent={goal.percent} done={goal.completed} label={goal.name} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{goal.name}</h3>
          <div style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {formatMoney(goal.savedAmount, goal.currency)}
            <span className="muted" style={{ fontWeight: 400 }}> of {formatMoney(goal.targetAmount, goal.currency)}</span>
          </div>
          <div className="row" style={{ marginTop: '0.35rem', gap: '0.4rem' }}>
            {goal.completed && <Badge tone="success" icon="check">Reached</Badge>}
            {note && <Badge tone={note.tone}>{note.text}</Badge>}
            {accountLabel && <span className="muted" style={{ fontSize: '0.8rem' }}>{accountLabel}</span>}
          </div>
        </div>
      </div>
      <div className="row" style={{ marginTop: '1rem' }}>
        <Button size="sm" icon="plus" disabled={goal.completed} onClick={() => setDialog('add')}>Add money</Button>
        <Button size="sm" disabled={goal.savedAmount <= 0} onClick={() => setDialog('take')}>Take back</Button>
        <span className="spacer" />
        <Button size="sm" variant="ghost" icon="edit" aria-label={`Edit ${goal.name}`} onClick={() => setDialog('edit')} />
        <Button size="sm" variant="ghost" icon="trash" aria-label={`Delete ${goal.name}`} onClick={() => setDialog('delete')} />
      </div>

      {(dialog === 'add' || dialog === 'take') && <AmountDialog goal={goal} kind={dialog} onClose={close} onDone={close} />}
      {dialog === 'edit' && <GoalDialog goal={goal} onClose={close} onDone={close} />}
      {dialog === 'delete' && (
        <ConfirmDialog
          danger
          title={`Delete “${goal.name}”?`}
          message="The money set aside is released back to the account's unreserved balance. Nothing is withdrawn."
          confirmLabel="Delete goal"
          pending={remove.pending}
          error={remove.error}
          onClose={close}
          onConfirm={async () => {
            if (await remove.run(undefined)) {
              toast.success('Goal deleted')
              close()
            }
          }}
        />
      )}
    </div>
  )
}
