import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { formatMoney } from '@/shared/format'
import { useQuery } from '@/shared/hooks/useQuery'
import { Avatar, Button, Card, EmptyState, ErrorMessage, PageHeader, SearchField, SelectField, SkeletonRows, Stat } from '@/shared/ui'
import { listAccounts } from './api'
import { OpenAccountDialog } from './OpenAccountDialog'
import { AccountStatusBadge } from './StatusBadge'
import { accountName, type AccountStatus } from './types'

export function AccountsPage() {
  const accounts = useQuery('accounts', listAccounts)
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [currency, setCurrency] = useState('')
  const [status, setStatus] = useState<'' | AccountStatus>('')
  const creating = params.get('new') === '1'

  const all = useMemo(() => accounts.data ?? [], [accounts.data])
  const currencies = useMemo(() => [...new Set(all.map((a) => a.currency))].sort(), [all])
  const visible = all.filter(
    (a) =>
      (!currency || a.currency === currency) &&
      (!status || a.status === status) &&
      (!search || `${accountName(a)} ${a.ownerName} ${a.accountNumber}`.toLowerCase().includes(search.toLowerCase())),
  )
  const totals = currencies.map((c) => ({
    currency: c,
    total: all.filter((a) => a.currency === c && a.status !== 'CLOSED').reduce((sum, a) => sum + a.balance, 0),
  }))

  const closeDialog = () => setParams({}, { replace: true })

  return (
    <>
      <PageHeader
        title="Accounts"
        description="Everything you hold, in one place."
        actions={
          <Button variant="primary" icon="plus" onClick={() => setParams({ new: '1' })}>
            Open account
          </Button>
        }
      />
      <ErrorMessage error={accounts.error} />

      {all.length > 0 && (
        <div className="grid cols-4" style={{ marginBottom: '1rem' }}>
          <Stat label="Accounts" icon="wallet" value={all.length} foot={`${all.filter((a) => a.status === 'ACTIVE').length} active`} />
          {totals.slice(0, 3).map((t) => (
            <Stat key={t.currency} label={`Total in ${t.currency}`} icon="bank" value={formatMoney(t.total, t.currency)} foot="Excluding closed accounts" />
          ))}
        </div>
      )}

      <div className="toolbar" style={{ marginBottom: '1rem' }}>
        <div className="grow">
          <SearchField label="Search accounts" placeholder="Search by name or number" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <SelectField label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
          <option value="">All currencies</option>
          {currencies.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </SelectField>
        <SelectField label="Status" value={status} onChange={(e) => setStatus(e.target.value as '' | AccountStatus)}>
          <option value="">Any status</option>
          <option value="ACTIVE">Active</option>
          <option value="FROZEN">Frozen</option>
          <option value="CLOSED">Closed</option>
        </SelectField>
      </div>

      {accounts.loading && !accounts.data && <SkeletonRows rows={3} />}
      {accounts.data && all.length === 0 && (
        <Card>
          <EmptyState icon="wallet" title="No accounts yet" action={<Button variant="primary" onClick={() => setParams({ new: '1' })}>Open your first account</Button>}>
            Open an account to start depositing, spending and saving.
          </EmptyState>
        </Card>
      )}
      {accounts.data && all.length > 0 && visible.length === 0 && (
        <Card>
          <EmptyState icon="search" title="No accounts match">Try a different search or clear the filters.</EmptyState>
        </Card>
      )}

      <div className="grid auto-grid">
        {visible.map((account) => (
          <Link key={account.id} to={`/accounts/${account.id}`} className="card interactive account-tile" aria-label={`${accountName(account)}, ${account.accountNumber}`}>
            <div className="tile-top">
              <Avatar name={account.ownerName} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="tile-name">{accountName(account)}</div>
                <div className="tile-sub">{account.accountNumber}</div>
              </div>
              <AccountStatusBadge status={account.status} />
            </div>
            <div>
              <div className="muted" style={{ fontSize: '0.8rem' }}>
                {account.nickname ? account.ownerName : 'Balance'} · {account.currency}
              </div>
              <div className="balance">{formatMoney(account.balance, account.currency)}</div>
            </div>
          </Link>
        ))}
      </div>

      {creating && (
        <OpenAccountDialog
          onClose={closeDialog}
          onCreated={() => {
            closeDialog()
            accounts.reload()
          }}
        />
      )}
    </>
  )
}
