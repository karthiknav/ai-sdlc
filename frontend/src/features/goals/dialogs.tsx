import { useState } from 'react'
import { accountName, useAccounts } from '@/features/accounts'
import { formatMoney } from '@/shared/format'
import { useMutation } from '@/shared/hooks/useMutation'
import { FormModal, MoneyField, SelectField, TextField, useToast } from '@/shared/ui'
import { contribute, createGoal, takeBack, updateGoal } from './api'
import type { Goal } from './types'

export function GoalDialog({ goal, accountId, onClose, onDone }: { goal?: Goal; accountId?: number; onClose: () => void; onDone: () => void }) {
  const accounts = useAccounts()
  const [name, setName] = useState(goal?.name ?? '')
  const [chosen, setChosen] = useState<number | ''>(accountId ?? '')
  const [target, setTarget] = useState(goal?.targetAmount.toString() ?? '')
  const [deadline, setDeadline] = useState(goal?.deadline ?? '')
  const toast = useToast()
  const usable = (accounts.data ?? []).filter((a) => a.status !== 'CLOSED')
  const selected = chosen === '' ? (accountId ?? usable[0]?.id) : chosen
  const save = useMutation(() => {
    const input = { name, targetAmount: Number(target), deadline: deadline || undefined }
    return goal ? updateGoal(goal.id, input) : createGoal({ ...input, accountId: selected })
  })
  return (
    <FormModal
      title={goal ? 'Edit goal' : 'New savings goal'}
      description={goal ? undefined : 'Money you set aside stays in the account; it is just reserved for this goal.'}
      submitLabel={goal ? 'Save' : 'Create goal'}
      pending={save.pending}
      error={save.error}
      onClose={onClose}
      onSubmit={async () => {
        if (await save.run(undefined)) {
          toast.success(goal ? 'Goal updated' : 'Goal created')
          onDone()
        }
      }}
    >
      <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} placeholder="Emergency fund" />
      {!goal && accountId === undefined && (
        <SelectField label="Account" value={selected ?? ''} onChange={(e) => setChosen(Number(e.target.value))}>
          {usable.map((a) => (
            <option key={a.id} value={a.id}>{accountName(a)} · {a.currency}</option>
          ))}
        </SelectField>
      )}
      <MoneyField label="Target amount" value={target} onChange={(e) => setTarget(e.target.value)} required min="1" />
      <TextField label="Deadline" hint="Optional" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
    </FormModal>
  )
}

export function AmountDialog({ goal, kind, onClose, onDone }: { goal: Goal; kind: 'add' | 'take'; onClose: () => void; onDone: () => void }) {
  const [amount, setAmount] = useState('')
  const toast = useToast()
  const act = useMutation(() => (kind === 'add' ? contribute : takeBack)(goal.id, Number(amount)))
  return (
    <FormModal
      title={kind === 'add' ? `Add to ${goal.name}` : `Take back from ${goal.name}`}
      description={`${formatMoney(goal.savedAmount, goal.currency)} saved of ${formatMoney(goal.targetAmount, goal.currency)}`}
      submitLabel={kind === 'add' ? 'Set aside' : 'Take back'}
      pending={act.pending}
      error={act.error}
      onClose={onClose}
      onSubmit={async () => {
        if (await act.run(undefined)) {
          toast.success(kind === 'add' ? 'Money set aside' : 'Money released')
          onDone()
        }
      }}
    >
      <MoneyField label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required autoComplete="off" />
    </FormModal>
  )
}
