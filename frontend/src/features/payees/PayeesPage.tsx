import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMutation } from '@/shared/hooks/useMutation'
import { useQuery } from '@/shared/hooks/useQuery'
import { Avatar, Badge, Button, ButtonLink, Card, ConfirmDialog, EmptyState, ErrorMessage, FormModal, Icon, PageHeader, SearchField, SkeletonRows, TextField, useToast } from '@/shared/ui'
import { createPayee, deletePayee, listPayees, updatePayee } from './api'
import type { Payee } from './types'

function AddPayeeDialog({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const toast = useToast()
  const create = useMutation(createPayee)
  return (
    <FormModal
      title="Add a payee"
      description="We check that the account number exists before saving."
      submitLabel="Add payee"
      pending={create.pending}
      error={create.error}
      onClose={onClose}
      onSubmit={async () => {
        const payee = await create.run({ name, accountNumber: accountNumber.trim().toUpperCase() })
        if (payee) {
          toast.success(`${payee.name} added`)
          onCreated()
        }
      }}
    >
      <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} placeholder="Grace Hopper" />
      <TextField label="Account number" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} required placeholder="BK0123456789" pattern="[Bb][Kk][0-9]{10}" title="BK followed by 10 digits" className="mono" />
    </FormModal>
  )
}

export function PayeesPage() {
  const payees = useQuery('payees', listPayees)
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [removing, setRemoving] = useState<Payee | null>(null)
  const toast = useToast()
  const favorite = useMutation((p: Payee) => updatePayee(p.id, { favorite: !p.favorite }))
  const remove = useMutation(async (p: Payee) => {
    await deletePayee(p.id)
    return true
  })

  const all = payees.data ?? []
  const visible = all.filter((p) => !search || `${p.name} ${p.accountNumber}`.toLowerCase().includes(search.toLowerCase()))
  const closeAdd = () => setParams({}, { replace: true })

  return (
    <>
      <PageHeader
        title="Payees"
        description="People and accounts you send money to. Favourites appear first and on the dashboard."
        actions={<Button variant="primary" icon="plus" onClick={() => setParams({ new: '1' })}>Add payee</Button>}
      />
      <ErrorMessage error={payees.error ?? favorite.error} />
      {all.length > 0 && (
        <div style={{ maxWidth: '24rem', marginBottom: '1rem' }}>
          <SearchField label="Search payees" placeholder="Search payees" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      )}
      <Card flush>
        {payees.loading && !payees.data && <div style={{ padding: '0 1.25rem' }}><SkeletonRows rows={3} /></div>}
        {payees.data && all.length === 0 && (
          <EmptyState icon="users" title="No payees yet" action={<Button variant="primary" onClick={() => setParams({ new: '1' })}>Add your first payee</Button>}>
            Save an account number once and send to it in two clicks.
          </EmptyState>
        )}
        {payees.data && all.length > 0 && visible.length === 0 && <EmptyState icon="search" title="No payees match" />}
        <ul className="list">
          {visible.map((p) => (
            <li key={p.id}>
              <Avatar name={p.name} />
              <div className="grow">
                <div className="title">{p.name} {p.accountStatus === 'FROZEN' && <Badge tone="info" icon="snowflake">Frozen</Badge>}</div>
                <div className="sub mono">{p.accountNumber}{p.currency ? ` · ${p.currency}` : ''}</div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label={p.favorite ? `Remove ${p.name} from favourites` : `Add ${p.name} to favourites`}
                aria-pressed={p.favorite}
                onClick={async () => (await favorite.run(p)) && payees.reload()}
              >
                <Icon name="star" size={17} fill={p.favorite ? 'currentColor' : 'none'} style={{ color: p.favorite ? 'var(--series-4)' : undefined }} />
              </Button>
              {p.accountId !== null && <ButtonLink size="sm" icon="send" to={`/transfer?payee=${p.id}`}>Send</ButtonLink>}
              <Button variant="ghost" size="sm" icon="trash" aria-label={`Delete ${p.name}`} onClick={() => setRemoving(p)} />
            </li>
          ))}
        </ul>
      </Card>
      <p className="muted" style={{ marginTop: '1rem' }}>
        Looking for an account number? Open it from <Link to="/accounts">Accounts</Link>.
      </p>

      {params.get('new') === '1' && (
        <AddPayeeDialog onClose={closeAdd} onCreated={() => { closeAdd(); payees.reload() }} />
      )}
      {removing && (
        <ConfirmDialog
          danger
          title={`Delete ${removing.name}?`}
          message="The payee is removed from your list. The account itself is not affected."
          confirmLabel="Delete payee"
          pending={remove.pending}
          error={remove.error}
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            if (await remove.run(removing)) {
              toast.success(`${removing.name} deleted`)
              setRemoving(null)
              payees.reload()
            }
          }}
        />
      )}
    </>
  )
}
