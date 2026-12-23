import { formatDateTime, formatMoney, humanize } from '@/shared/format'
import { Badge, Icon } from '@/shared/ui'
import { TYPE_META, type Transaction } from './types'

interface AccountInfo {
  id: number
  currency: string
  name: string
}

/** Ledger rows with the direction of money visible at a glance. Used by Activity and account pages. */
export function TransactionTable({
  rows,
  accounts,
  showAccount,
  onSelect,
}: {
  rows: Transaction[]
  accounts: AccountInfo[]
  showAccount?: boolean
  onSelect?: (tx: Transaction) => void
}) {
  const byId = new Map(accounts.map((a) => [a.id, a]))
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            <th>Date</th>
            <th className="num">Amount</th>
            <th className="num">Balance after</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((tx) => {
            const meta = TYPE_META[tx.type]
            const account = byId.get(tx.accountId)
            const currency = account?.currency ?? 'USD'
            const kind = tx.type === 'TRANSFER_IN' || tx.type === 'TRANSFER_OUT' ? 'move' : meta.direction
            return (
              <tr key={tx.id} className={onSelect ? 'clickable' : undefined} onClick={onSelect ? () => onSelect(tx) : undefined}>
                <td>
                  <div className="cell-main">
                    <span className={`icon-chip ${kind}`}>
                      <Icon name={meta.icon} size={16} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      {onSelect ? (
                        <button
                          type="button"
                          className="cell-title"
                          style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', textAlign: 'left' }}
                          onClick={(e) => {
                            e.stopPropagation()
                            onSelect(tx)
                          }}
                        >
                          {tx.description || meta.label}
                        </button>
                      ) : (
                        <div className="cell-title">{tx.description || meta.label}</div>
                      )}
                      <div className="cell-sub">
                        {meta.label}
                        {showAccount && account ? ` · ${account.name}` : ''}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{tx.category ? <Badge>{humanize(tx.category)}</Badge> : <span className="muted">—</span>}</td>
                <td className="muted" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(tx.createdAt)}</td>
                <td className={`num ${meta.direction === 'in' ? 'success-text' : ''}`} style={{ fontWeight: 600 }}>
                  {meta.direction === 'in' ? '+' : '−'}
                  {formatMoney(tx.amount, currency)}
                </td>
                <td className="num muted">{formatMoney(tx.balanceAfter, currency)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
