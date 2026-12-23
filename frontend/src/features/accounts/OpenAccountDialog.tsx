import { useState } from 'react'
import { useMutation } from '@/shared/hooks/useMutation'
import { FormModal, SelectField, TextField, useToast } from '@/shared/ui'
import { createAccount } from './api'
import { CURRENCIES, type Account } from './types'

export function OpenAccountDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (account: Account) => void }) {
  const [ownerName, setOwnerName] = useState('')
  const [nickname, setNickname] = useState('')
  const [currency, setCurrency] = useState('USD')
  const toast = useToast()
  const create = useMutation(createAccount)

  async function submit() {
    const account = await create.run({ ownerName, currency, nickname: nickname.trim() || undefined })
    if (account) {
      toast.success(`Account ${account.accountNumber} opened`)
      onCreated(account)
    }
  }

  return (
    <FormModal
      title="Open an account"
      description="A new account starts with a zero balance."
      submitLabel="Open account"
      pending={create.pending}
      error={create.error}
      onSubmit={submit}
      onClose={onClose}
    >
      <TextField label="Owner name" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required maxLength={100} placeholder="Ada Lovelace" />
      <TextField label="Nickname" hint="Optional, e.g. Everyday or Holiday fund" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={60} />
      <SelectField label="Currency" hint="Cannot be changed later" value={currency} onChange={(e) => setCurrency(e.target.value)}>
        {CURRENCIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </SelectField>
    </FormModal>
  )
}
