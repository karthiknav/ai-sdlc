import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Slot } from '@/features/Slot'
import { formatDate, formatMoney } from '@/shared/format'
import { useMutation } from '@/shared/hooks/useMutation'
import { useQuery } from '@/shared/hooks/useQuery'
import { Alert, Avatar, Card, ConfirmDialog, EmptyState, FormModal, Menu, PageHeader, Skeleton, TextField, useToast } from '@/shared/ui'
import { closeAccount, freezeAccount, getAccount, renameAccount, unfreezeAccount } from './api'
import { AccountStatusBadge } from './StatusBadge'
import { accountName } from './types'

type Dialog = 'rename' | 'freeze' | 'unfreeze' | 'close' | null

export function AccountDetailPage() {
  const id = Number(useParams().id)
  const account = useQuery(`account:${id}`, () => getAccount(id))
  const [dialog, setDialog] = useState<Dialog>(null)
  const [nickname, setNickname] = useState('')
  const toast = useToast()

  const done = (message: string) => {
    toast.success(message)
    setDialog(null)
    account.reload()
  }
  const rename = useMutation((name: string) => renameAccount(id, name))
  const freeze = useMutation(() => freezeAccount(id))
  const unfreeze = useMutation(() => unfreezeAccount(id))
  const close = useMutation(() => closeAccount(id))

  if (account.error) {
    return (
      <Card>
        <EmptyState icon="alert" title="Account not available" action={<Link to="/accounts" className="btn btn-secondary">Back to accounts</Link>}>
          {account.error.message}
        </EmptyState>
      </Card>
    )
  }
  const a = account.data
  if (!a) {
    return (
      <div className="stack">
        <Skeleton height="2.5rem" width="40%" />
        <Skeleton height="9rem" />
      </div>
    )
  }

  const closed = a.status === 'CLOSED'

  return (
    <>
      <PageHeader
        breadcrumbs={<><Link to="/accounts">Accounts</Link> / {accountName(a)}</>}
        title={accountName(a)}
        description={`${a.ownerName} · ${a.accountNumber}`}
        actions={
          <>
            {!closed && <Slot name="account.actions" props={{ accountId: a.id }} />}
            <Menu
              label="Account options"
              trigger={<>Manage</>}
              entries={[
                { label: 'Rename', icon: 'edit', onSelect: () => { setNickname(a.nickname ?? ''); setDialog('rename') } },
                ...(a.status === 'ACTIVE' ? [{ label: 'Freeze account', icon: 'snowflake' as const, onSelect: () => setDialog('freeze') }] : []),
                ...(a.status === 'FROZEN' ? [{ label: 'Unfreeze account', icon: 'snowflake' as const, onSelect: () => setDialog('unfreeze') }] : []),
                ...(!closed ? [{ kind: 'separator' as const }, { label: 'Close account', icon: 'lock' as const, danger: true, onSelect: () => setDialog('close') }] : []),
              ]}
            />
          </>
        }
      />

      {a.status === 'FROZEN' && <div style={{ marginBottom: '1rem' }}><Alert tone="info">This account is frozen: money can arrive but cannot leave until it is unfrozen.</Alert></div>}
      {closed && <div style={{ marginBottom: '1rem' }}><Alert tone="warning">This account is closed. It keeps its history but accepts no new movements.</Alert></div>}

      <div className="stack">
        <Card>
          <div className="row" style={{ gap: '1.5rem', alignItems: 'flex-start' }}>
            <Avatar name={a.ownerName} />
            <div style={{ flex: 1, minWidth: '12rem' }}>
              <div className="muted">Available balance</div>
              <div className="balance-hero" aria-label="Balance">{formatMoney(a.balance, a.currency)}</div>
            </div>
            <dl className="kv">
              <dt>Status</dt>
              <dd><AccountStatusBadge status={a.status} always /></dd>
              <dt>Currency</dt>
              <dd>{a.currency}</dd>
              <dt>Opened</dt>
              <dd>{formatDate(a.createdAt)}</dd>
            </dl>
          </div>
        </Card>

        <Slot name="account.sections" props={{ accountId: a.id }} />
      </div>

      {dialog === 'rename' && (
        <FormModal title="Rename account" description="The nickname is only a label. Leave it empty to remove it." submitLabel="Save" pending={rename.pending} error={rename.error}
          onClose={() => setDialog(null)}
          onSubmit={async () => (await rename.run(nickname)) && done('Account renamed')}>
          <TextField label="Nickname" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={60} />
        </FormModal>
      )}
      {dialog === 'freeze' && (
        <ConfirmDialog title="Freeze this account?" message="Money will still be able to arrive, but withdrawals, transfers out and card spending will be refused until you unfreeze it." confirmLabel="Freeze account"
          pending={freeze.pending} error={freeze.error} onClose={() => setDialog(null)}
          onConfirm={async () => (await freeze.run(undefined)) && done('Account frozen')} />
      )}
      {dialog === 'unfreeze' && (
        <ConfirmDialog title="Unfreeze this account?" message="Withdrawals, transfers and card spending will work again." confirmLabel="Unfreeze account"
          pending={unfreeze.pending} error={unfreeze.error} onClose={() => setDialog(null)}
          onConfirm={async () => (await unfreeze.run(undefined)) && done('Account unfrozen')} />
      )}
      {dialog === 'close' && (
        <ConfirmDialog danger title="Close this account?" message="Closing cannot be undone. The balance must be zero, and the account will accept no further movements." confirmLabel="Close account"
          pending={close.pending} error={close.error} onClose={() => setDialog(null)}
          onConfirm={async () => (await close.run(undefined)) && done('Account closed')} />
      )}
    </>
  )
}
