import { useState } from 'react'
import { accountName, useAccounts } from '@/features/accounts'
import { useCategories } from '@/features/transactions'
import { formatDateTime, formatMoney, humanize } from '@/shared/format'
import { useMutation } from '@/shared/hooks/useMutation'
import { useQuery } from '@/shared/hooks/useQuery'
import { Button, EmptyState, ErrorMessage, FormModal, Modal, MoneyField, SelectField, SkeletonRows, TextField, useToast } from '@/shared/ui'
import { changeLimit, issueCard, listPurchases, purchase } from './api'
import type { Card } from './types'

export function IssueCardDialog({ accountId, onClose, onDone }: { accountId?: number; onClose: () => void; onDone: () => void }) {
  const accounts = useAccounts()
  const [chosen, setChosen] = useState<number | ''>(accountId ?? '')
  const [limit, setLimit] = useState('')
  const toast = useToast()
  const usable = (accounts.data ?? []).filter((a) => a.status !== 'CLOSED')
  const selected = chosen === '' ? (accountId ?? usable[0]?.id) : chosen
  const issue = useMutation(() => issueCard({ accountId: selected!, monthlyLimit: limit ? Number(limit) : undefined }))
  return (
    <FormModal
      title="Issue a debit card"
      description="Spending comes straight out of the account. The full card number is never stored."
      submitLabel="Issue card"
      pending={issue.pending}
      error={issue.error}
      onClose={onClose}
      onSubmit={async () => {
        const card = await issue.run(undefined)
        if (card) {
          toast.success(`Card ending ${card.last4} issued`)
          onDone()
        }
      }}
    >
      {accountId === undefined && (
        <SelectField label="Account" value={selected ?? ''} onChange={(e) => setChosen(Number(e.target.value))}>
          {usable.map((a) => (
            <option key={a.id} value={a.id}>{accountName(a)} · {a.currency}</option>
          ))}
        </SelectField>
      )}
      <MoneyField label="Monthly spending limit" hint="Optional. Leave empty for no limit." value={limit} onChange={(e) => setLimit(e.target.value)} min="1" />
    </FormModal>
  )
}

export function LimitDialog({ card, onClose, onDone }: { card: Card; onClose: () => void; onDone: () => void }) {
  const [limit, setLimit] = useState(card.monthlyLimit?.toString() ?? '')
  const toast = useToast()
  const save = useMutation(() => changeLimit(card.id, limit ? Number(limit) : null))
  return (
    <FormModal
      title="Monthly limit"
      description={`Spent so far this month: ${formatMoney(card.spentThisMonth, card.currency)}`}
      submitLabel="Save limit"
      pending={save.pending}
      error={save.error}
      onClose={onClose}
      onSubmit={async () => {
        if (await save.run(undefined)) {
          toast.success('Limit updated')
          onDone()
        }
      }}
    >
      <MoneyField label="Monthly spending limit" hint="Empty removes the limit." value={limit} onChange={(e) => setLimit(e.target.value)} min="1" />
    </FormModal>
  )
}

const MERCHANTS = ['Corner Market', 'Streamflix', 'Rideshare', 'Book Barn']

/** Simulates a point-of-sale spend, so the card's rules can be seen working. */
export function PurchaseDialog({ card, onClose, onDone }: { card: Card; onClose: () => void; onDone: () => void }) {
  const categories = useCategories()
  const [amount, setAmount] = useState('')
  const [merchant, setMerchant] = useState(MERCHANTS[0])
  const [category, setCategory] = useState('SHOPPING')
  const toast = useToast()
  const pay = useMutation(() => purchase(card.id, { amount: Number(amount), merchant, category }))
  return (
    <FormModal
      title="Simulate a purchase"
      description={`Card ending ${card.last4}. This spends real (demo) money from the account.`}
      submitLabel="Pay"
      pending={pay.pending}
      error={pay.error}
      onClose={onClose}
      onSubmit={async () => {
        if (await pay.run(undefined)) {
          toast.success(`Paid ${formatMoney(Number(amount), card.currency)} at ${merchant}`)
          onDone()
        }
      }}
    >
      <TextField label="Merchant" value={merchant} onChange={(e) => setMerchant(e.target.value)} required maxLength={60} list="merchants" />
      <datalist id="merchants">{MERCHANTS.map((m) => <option key={m} value={m} />)}</datalist>
      <MoneyField label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required autoComplete="off" />
      <SelectField label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
        {(categories.data ?? ['SHOPPING']).map((c) => (
          <option key={c} value={c}>{humanize(c)}</option>
        ))}
      </SelectField>
    </FormModal>
  )
}

export function PurchasesDialog({ card, onClose }: { card: Card; onClose: () => void }) {
  const purchases = useQuery(`card-purchases:${card.id}`, () => listPurchases(card.id))
  return (
    <Modal title={`Purchases · •••• ${card.last4}`} onClose={onClose} footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      <ErrorMessage error={purchases.error} />
      {!purchases.data && purchases.loading && <SkeletonRows rows={3} />}
      {purchases.data?.length === 0 && <EmptyState icon="receipt" title="No purchases yet" />}
      {purchases.data && purchases.data.length > 0 && (
        <ul className="list" style={{ margin: '0 -1.5rem' }}>
          {purchases.data.map((p) => (
            <li key={p.id}>
              <div className="grow">
                <div className="title">{p.merchant}</div>
                <div className="sub">{formatDateTime(p.createdAt)}{p.category ? ` · ${humanize(p.category)}` : ''}</div>
              </div>
              <strong>−{formatMoney(p.amount, card.currency)}</strong>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
