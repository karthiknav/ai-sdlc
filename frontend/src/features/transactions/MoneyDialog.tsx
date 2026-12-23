import { useState } from 'react'
import { useAccounts, accountName } from '@/features/accounts'
import { formatMoney, humanize } from '@/shared/format'
import { useMutation } from '@/shared/hooks/useMutation'
import { useQuery } from '@/shared/hooks/useQuery'
import { FormModal, MoneyField, SelectField, TextField, useToast } from '@/shared/ui'
import { deposit, listCategories, withdraw } from './api'

const SYMBOLS: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', CHF: 'Fr', SEK: 'kr', CAD: '$', AUD: '$' }

/** Deposit into, or withdraw from, an account. Pass `accountId` to lock it, or leave it out to let the user choose. */
export function MoneyDialog({
  kind,
  accountId,
  onClose,
  onDone,
}: {
  kind: 'deposit' | 'withdraw'
  accountId?: number
  onClose: () => void
  onDone: () => void
}) {
  const accounts = useAccounts()
  const categories = useQuery('transaction-categories', listCategories)
  const [chosen, setChosen] = useState<number | ''>(accountId ?? '')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const toast = useToast()

  const usable = (accounts.data ?? []).filter((a) => a.status !== 'CLOSED' && (kind === 'deposit' || a.status === 'ACTIVE'))
  const selectedId = chosen === '' ? (accountId ?? usable[0]?.id) : chosen
  const account = accounts.data?.find((a) => a.id === selectedId)
  const action = useMutation(() =>
    (kind === 'deposit' ? deposit : withdraw)(selectedId!, {
      amount: Number(amount),
      description: description.trim() || undefined,
      category: category || undefined,
    }),
  )

  return (
    <FormModal
      title={kind === 'deposit' ? 'Deposit money' : 'Withdraw money'}
      description={account ? `${accountName(account)} · balance ${formatMoney(account.balance, account.currency)}` : undefined}
      submitLabel={kind === 'deposit' ? 'Deposit' : 'Withdraw'}
      pending={action.pending}
      error={action.error}
      onClose={onClose}
      onSubmit={async () => {
        const tx = await action.run(undefined)
        if (tx && account) {
          toast.success(`${kind === 'deposit' ? 'Deposited' : 'Withdrew'} ${formatMoney(Number(amount), account.currency)}`)
          onDone()
        }
      }}
    >
      {accountId === undefined && (
        <SelectField label="Account" value={selectedId ?? ''} onChange={(e) => setChosen(Number(e.target.value))}>
          {usable.map((a) => (
            <option key={a.id} value={a.id}>
              {accountName(a)} · {a.accountNumber}
            </option>
          ))}
        </SelectField>
      )}
      <MoneyField label="Amount" symbol={account ? (SYMBOLS[account.currency] ?? account.currency) : '$'} value={amount} onChange={(e) => setAmount(e.target.value)} required autoComplete="off" />
      <SelectField label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">No category</option>
        {(categories.data ?? []).map((c) => (
          <option key={c} value={c}>
            {humanize(c)}
          </option>
        ))}
      </SelectField>
      <TextField label="Description" hint="Optional" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} />
    </FormModal>
  )
}
