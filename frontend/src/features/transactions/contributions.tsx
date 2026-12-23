import { useState } from 'react'
import { Link } from 'react-router-dom'
import { accountName, useAccounts } from '@/features/accounts'
import type { SlotProps } from '@/features/types'
import { usePayees } from '@/features/payees'
import { useQuery } from '@/shared/hooks/useQuery'
import { Avatar, Button, ButtonLink, Card, EmptyState, ErrorMessage, SkeletonRows } from '@/shared/ui'
import { listTransactions } from './api'
import { MoneyDialog } from './MoneyDialog'
import { TransactionTable } from './TransactionTable'

/** Deposit / Withdraw / Transfer buttons on an account's page. */
export function AccountMoneyActions({ accountId }: SlotProps['account.actions']) {
  const [dialog, setDialog] = useState<'deposit' | 'withdraw' | null>(null)
  const accounts = useAccounts()
  const account = accounts.data?.find((a) => a.id === accountId)
  return (
    <>
      <Button icon="arrowDownLeft" onClick={() => setDialog('deposit')}>Deposit</Button>
      <Button icon="arrowUpRight" disabled={account?.status === 'FROZEN'} onClick={() => setDialog('withdraw')}>Withdraw</Button>
      <ButtonLink variant="primary" icon="send" to={`/transfer?from=${accountId}`}>Transfer</ButtonLink>
      {dialog && (
        <MoneyDialog kind={dialog} accountId={accountId} onClose={() => setDialog(null)} onDone={() => setDialog(null)} />
      )}
    </>
  )
}

/** Latest entries of one account, on its page. */
export function AccountActivity({ accountId }: SlotProps['account.sections']) {
  const accounts = useAccounts()
  const history = useQuery(`account-activity:${accountId}`, () => listTransactions(accountId, 8))
  const infos = (accounts.data ?? []).map((a) => ({ id: a.id, currency: a.currency, name: accountName(a) }))
  return (
    <Card title="Recent activity" actions={<Link to={`/activity?account=${accountId}`}>View all</Link>} flush>
      <ErrorMessage error={history.error} />
      {!history.data && history.loading && <div style={{ padding: '0 1.25rem 1.25rem' }}><SkeletonRows rows={3} /></div>}
      {history.data?.length === 0 && <EmptyState icon="activity" title="No activity yet">Deposits, withdrawals and transfers will appear here.</EmptyState>}
      {history.data && history.data.length > 0 && <TransactionTable rows={history.data} accounts={infos} />}
    </Card>
  )
}

/** Dashboard shortcut: send to a favourite payee in one click. */
export function QuickSendWidget() {
  const payees = usePayees()
  const favourites = (payees.data ?? []).filter((p) => p.favorite && p.accountId !== null).slice(0, 5)
  return (
    <Card title="Quick send" actions={<Link to="/payees">All payees</Link>}>
      {payees.data && favourites.length === 0 && <p className="muted">Star a payee to see them here.</p>}
      <div className="row" style={{ gap: '1.1rem' }}>
        {favourites.map((p) => (
          <Link key={p.id} to={`/transfer?payee=${p.id}`} className="stack-sm" style={{ alignItems: 'center', color: 'inherit', width: '4.5rem', textAlign: 'center' }} aria-label={`Send to ${p.name}`}>
            <Avatar name={p.name} />
            <span style={{ fontSize: '0.78rem', lineHeight: 1.2 }}>{p.name.split(' ')[0]}</span>
          </Link>
        ))}
      </div>
    </Card>
  )
}
