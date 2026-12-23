import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { accountName, useAccounts } from '@/features/accounts'
import { usePayees } from '@/features/payees'
import { formatMoney } from '@/shared/format'
import { useMutation } from '@/shared/hooks/useMutation'
import { Alert, Button, ButtonLink, Card, ErrorMessage, Icon, MoneyField, PageHeader, SelectField, TextField, useToast } from '@/shared/ui'
import { transfer } from './api'
import type { TransferResult } from './types'

type Step = 'form' | 'review' | 'done'

function Stepper({ step }: { step: Step }) {
  const steps: [Step, string][] = [['form', 'Details'], ['review', 'Review'], ['done', 'Done']]
  const index = steps.findIndex(([s]) => s === step)
  return (
    <ol className="stepper" aria-label="Progress" style={{ listStyle: 'none', padding: 0 }}>
      {steps.map(([s, label], i) => (
        <li key={s} className={`step ${i === index ? 'current' : i < index ? 'done' : ''}`} aria-current={i === index ? 'step' : undefined}>
          <span className="n">{i < index ? <Icon name="check" size={13} /> : i + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  )
}

export function TransferPage() {
  const accounts = useAccounts()
  const payees = usePayees()
  const [params] = useSearchParams()
  const toast = useToast()
  const [step, setStep] = useState<Step>('form')
  const [from, setFrom] = useState(params.get('from') ?? '')
  const [to, setTo] = useState(params.get('payee') ? `p:${params.get('payee')}` : '')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [result, setResult] = useState<TransferResult | null>(null)

  const own = accounts.data ?? []
  const people = payees.data ?? []
  const source = own.find((a) => String(a.id) === from)
  const destination = to.startsWith('p:')
    ? (() => {
        const p = people.find((x) => `p:${x.id}` === to)
        return p && p.accountId !== null ? { accountId: p.accountId, label: p.name, currency: p.currency, number: p.accountNumber } : undefined
      })()
    : (() => {
        const a = own.find((x) => `a:${x.id}` === to)
        return a ? { accountId: a.id, label: accountName(a), currency: a.currency, number: a.accountNumber } : undefined
      })()

  const value = Number(amount)
  let problem: string | null = null
  if (source && source.status !== 'ACTIVE') problem = `${accountName(source)} is ${source.status.toLowerCase()} and cannot send money.`
  else if (source && destination && source.id === destination.accountId) problem = 'Choose two different accounts.'
  else if (source && destination?.currency && destination.currency !== source.currency) problem = `Cross-currency transfers are not supported (${source.currency} to ${destination.currency}).`
  else if (source && value > source.balance) problem = `That is more than the available ${formatMoney(source.balance, source.currency)}.`

  const send = useMutation(() =>
    transfer({ fromAccountId: source!.id, toAccountId: destination!.accountId, amount: value, description: note.trim() || undefined }),
  )

  function review(event: FormEvent) {
    event.preventDefault()
    if (!problem) setStep('review')
  }

  async function confirm() {
    const outcome = await send.run(undefined)
    if (outcome) {
      setResult(outcome)
      setStep('done')
      toast.success('Transfer completed')
      accounts.reload()
    } else {
      setStep('form')
    }
  }

  function reset() {
    setStep('form')
    setAmount('')
    setNote('')
    setResult(null)
  }

  return (
    <>
      <PageHeader title="Transfer" description="Move money to one of your accounts or to a saved payee." />
      <ErrorMessage error={accounts.error ?? payees.error} />
      <div style={{ maxWidth: '38rem' }}>
        <Stepper step={step} />

        {step === 'form' && (
          <Card>
            <form className="stack" onSubmit={review}>
              <ErrorMessage error={send.error} />
              <SelectField label="From" value={from} onChange={(e) => setFrom(e.target.value)} required>
                <option value="" disabled>Select account</option>
                {own.filter((a) => a.status === 'ACTIVE').map((a) => (
                  <option key={a.id} value={a.id}>
                    {accountName(a)} · {formatMoney(a.balance, a.currency)}
                  </option>
                ))}
              </SelectField>
              <SelectField label="To" value={to} onChange={(e) => setTo(e.target.value)} required>
                <option value="" disabled>Select account or payee</option>
                <optgroup label="My accounts">
                  {own.filter((a) => a.status !== 'CLOSED').map((a) => (
                    <option key={a.id} value={`a:${a.id}`}>
                      {accountName(a)} · {a.accountNumber}
                    </option>
                  ))}
                </optgroup>
                {people.length > 0 && (
                  <optgroup label="Payees">
                    {people.filter((p) => p.accountId !== null).map((p) => (
                      <option key={p.id} value={`p:${p.id}`}>
                        {p.name} · {p.accountNumber}
                      </option>
                    ))}
                  </optgroup>
                )}
              </SelectField>
              <MoneyField label="Amount" symbol={source?.currency === 'EUR' ? '€' : source?.currency === 'GBP' ? '£' : '$'} value={amount} onChange={(e) => setAmount(e.target.value)} required autoComplete="off" />
              <TextField label="Note" hint="Optional. Shown on both statements." value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
              {problem && <Alert tone="warning">{problem}</Alert>}
              <div className="row">
                <span className="spacer" />
                <Button variant="primary" type="submit" icon="arrowRight" disabled={!source || !destination || !(value > 0) || Boolean(problem)}>
                  Review
                </Button>
              </div>
            </form>
          </Card>
        )}

        {step === 'review' && source && destination && (
          <Card title="Review your transfer">
            <div className="stack">
              <div className="balance-hero">{formatMoney(value, source.currency)}</div>
              <dl className="kv">
                <dt>From</dt>
                <dd>{accountName(source)} <span className="muted mono">{source.accountNumber}</span></dd>
                <dt>To</dt>
                <dd>{destination.label} <span className="muted mono">{destination.number}</span></dd>
                {note.trim() && (<><dt>Note</dt><dd>{note.trim()}</dd></>)}
                <dt>Balance after</dt>
                <dd>{formatMoney(source.balance - value, source.currency)}</dd>
              </dl>
              <ErrorMessage error={send.error} />
              <div className="row">
                <Button variant="secondary" onClick={() => setStep('form')}>Back</Button>
                <span className="spacer" />
                <Button variant="primary" icon="send" pending={send.pending} onClick={confirm}>Confirm transfer</Button>
              </div>
            </div>
          </Card>
        )}

        {step === 'done' && result && source && destination && (
          <Card>
            <div className="stack">
              <p role="status" className="success-text" style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                Transfer {result.transferId.slice(0, 8)} completed
              </p>
              <div className="receipt">
                <div className="balance-hero">{formatMoney(result.debit.amount, source.currency)}</div>
                <dl className="kv" style={{ marginTop: '0.75rem' }}>
                  <dt>From</dt>
                  <dd>{accountName(source)}</dd>
                  <dt>To</dt>
                  <dd>{destination.label}</dd>
                  <dt>New balance</dt>
                  <dd>{formatMoney(result.debit.balanceAfter, source.currency)}</dd>
                  <dt>Reference</dt>
                  <dd className="mono">{result.transferId}</dd>
                </dl>
              </div>
              <div className="row">
                <Button onClick={reset}>Make another transfer</Button>
                <ButtonLink variant="primary" to={`/activity?account=${source.id}`}>View activity</ButtonLink>
              </div>
            </div>
          </Card>
        )}
      </div>
    </>
  )
}
