import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { accountName, useAccounts } from '@/features/accounts'
import { humanize } from '@/shared/format'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { useQuery } from '@/shared/hooks/useQuery'
import { Button, Card, EmptyState, ErrorMessage, PageHeader, Pagination, SearchField, SelectField, SkeletonRows, TextField } from '@/shared/ui'
import { exportUrl, listCategories, searchTransactions } from './api'
import { MoneyDialog } from './MoneyDialog'
import { TransactionDetailDialog } from './TransactionDetailDialog'
import { TransactionTable } from './TransactionTable'
import type { Transaction, TransactionFilters, TransactionType } from './types'

const PAGE_SIZE = 15

export function ActivityPage() {
  const accounts = useAccounts()
  const categories = useQuery('transaction-categories', listCategories)
  const [params, setParams] = useSearchParams()
  const [filters, setFilters] = useState<TransactionFilters>({
    accountId: Number(params.get('account')) || '',
    type: '',
    category: '',
    from: '',
    to: '',
    q: '',
  })
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<Transaction | null>(null)
  const action = params.get('action')
  const dialog = action === 'deposit' || action === 'withdraw' ? action : null

  const effective = { ...filters, q: useDebouncedValue(filters.q ?? '') }
  const result = useQuery(`activity:${JSON.stringify([effective, page])}`, () => searchTransactions(effective, page, PAGE_SIZE))

  const update = (patch: Partial<TransactionFilters>) => {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(0)
  }
  const active = Boolean(filters.accountId || filters.type || filters.category || filters.from || filters.to || filters.q)
  const clear = () => update({ accountId: '', type: '', category: '', from: '', to: '', q: '' })

  const accountInfos = (accounts.data ?? []).map((a) => ({ id: a.id, currency: a.currency, name: accountName(a) }))
  const names = Object.fromEntries(accountInfos.map((a) => [a.id, a.name]))
  const closeDialog = () => setParams({}, { replace: true })
  const data = result.data

  return (
    <>
      <PageHeader
        title="Activity"
        description="Every deposit, withdrawal and transfer, newest first."
        actions={
          <>
            <a className="btn btn-secondary" href={exportUrl({ ...effective })} download="transactions.csv">
              Export CSV
            </a>
            <Button icon="arrowUpRight" onClick={() => setParams({ action: 'withdraw' })}>Withdraw</Button>
            <Button variant="primary" icon="arrowDownLeft" onClick={() => setParams({ action: 'deposit' })}>Deposit</Button>
          </>
        }
      />

      <Card>
        <div className="toolbar">
          <div className="grow">
            <SearchField label="Search descriptions" placeholder="Search descriptions" value={filters.q ?? ''} onChange={(e) => update({ q: e.target.value })} />
          </div>
          <SelectField label="Account" value={filters.accountId ?? ''} onChange={(e) => update({ accountId: e.target.value ? Number(e.target.value) : '' })}>
            <option value="">All accounts</option>
            {accountInfos.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </SelectField>
          <SelectField label="Type" value={filters.type ?? ''} onChange={(e) => update({ type: e.target.value as TransactionType | '' })}>
            <option value="">All types</option>
            <option value="DEPOSIT">Deposits</option>
            <option value="WITHDRAWAL">Withdrawals</option>
            <option value="TRANSFER_IN">Transfers in</option>
            <option value="TRANSFER_OUT">Transfers out</option>
          </SelectField>
          <SelectField label="Category" value={filters.category ?? ''} onChange={(e) => update({ category: e.target.value })}>
            <option value="">All categories</option>
            {(categories.data ?? []).map((c) => (
              <option key={c} value={c}>{humanize(c)}</option>
            ))}
          </SelectField>
          <TextField label="From" type="date" value={filters.from ?? ''} onChange={(e) => update({ from: e.target.value })} />
          <TextField label="To" type="date" value={filters.to ?? ''} onChange={(e) => update({ to: e.target.value })} />
          {active && <Button variant="ghost" icon="x" onClick={clear}>Clear</Button>}
        </div>
      </Card>

      <div style={{ marginTop: '1rem' }}>
        <ErrorMessage error={result.error ?? accounts.error} />
        <Card flush>
          {!data && result.loading && <div style={{ padding: '0 1.25rem 1.25rem' }}><SkeletonRows rows={6} /></div>}
          {data && data.items.length === 0 && (
            <EmptyState icon="activity" title={active ? 'No transactions match' : 'No transactions yet'} action={active ? <Button onClick={clear}>Clear filters</Button> : undefined}>
              {active ? 'Try widening the date range or removing a filter.' : 'Deposit money into an account to get started.'}
            </EmptyState>
          )}
          {data && data.items.length > 0 && (
            <div style={{ opacity: result.loading ? 0.6 : 1, transition: 'opacity 0.15s' }}>
              <TransactionTable rows={data.items} accounts={accountInfos} showAccount onSelect={setSelected} />
              <Pagination page={data.page} totalPages={data.totalPages} totalItems={data.totalItems} pageSize={data.size} onPage={setPage} />
            </div>
          )}
        </Card>
      </div>

      {dialog && (
        <MoneyDialog kind={dialog} onClose={closeDialog} onDone={() => { closeDialog(); accounts.reload(); result.reload() }} />
      )}
      {selected && (
        <TransactionDetailDialog
          tx={selected}
          currency={accountInfos.find((a) => a.id === selected.accountId)?.currency ?? 'USD'}
          accountNames={names}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}
