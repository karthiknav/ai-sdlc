import { formatDateTime, formatMoney, humanize } from '@/shared/format'
import { useQuery } from '@/shared/hooks/useQuery'
import { Badge, Button, ErrorMessage, Modal, Skeleton } from '@/shared/ui'
import { getTransfer } from './api'
import { TYPE_META, type Transaction } from './types'

/** Everything known about one ledger entry; for transfers, also the other side. */
export function TransactionDetailDialog({
  tx,
  currency,
  accountNames,
  onClose,
}: {
  tx: Transaction
  currency: string
  accountNames: Record<number, string>
  onClose: () => void
}) {
  const meta = TYPE_META[tx.type]
  const transfer = useQuery(`transfer:${tx.transferId ?? 'none'}`, () => (tx.transferId ? getTransfer(tx.transferId) : Promise.resolve(null)))
  return (
    <Modal title="Transaction details" onClose={onClose} footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      <div className="stack">
        <div>
          <div className={`balance-hero ${meta.direction === 'in' ? 'success-text' : ''}`}>
            {meta.direction === 'in' ? '+' : '−'}
            {formatMoney(tx.amount, currency)}
          </div>
          <div className="muted">{tx.description || meta.label}</div>
        </div>
        <dl className="kv">
          <dt>Type</dt>
          <dd>{meta.label}</dd>
          <dt>Account</dt>
          <dd>{accountNames[tx.accountId] ?? `#${tx.accountId}`}</dd>
          <dt>Date</dt>
          <dd>{formatDateTime(tx.createdAt)}</dd>
          <dt>Category</dt>
          <dd>{tx.category ? <Badge>{humanize(tx.category)}</Badge> : '—'}</dd>
          <dt>Balance after</dt>
          <dd>{formatMoney(tx.balanceAfter, currency)}</dd>
          <dt>Reference</dt>
          <dd className="mono">#{tx.id}</dd>
          {tx.transferId && (
            <>
              <dt>{tx.type === 'TRANSFER_OUT' ? 'Sent to' : 'Received from'}</dt>
              <dd>
                {transfer.loading && !transfer.data ? (
                  <Skeleton width="10rem" />
                ) : transfer.data ? (
                  accountNames[(tx.type === 'TRANSFER_OUT' ? transfer.data.credit : transfer.data.debit).accountId] ?? '—'
                ) : (
                  '—'
                )}
              </dd>
              <dt>Transfer ID</dt>
              <dd className="mono">{tx.transferId.slice(0, 8)}</dd>
            </>
          )}
        </dl>
        <ErrorMessage error={transfer.error} />
      </div>
    </Modal>
  )
}
