import { Badge } from '@/shared/ui'
import type { Card } from './types'

/** The picture of a card. The number is masked: only the last four digits ever reach the browser. */
export function PayCard({ card }: { card: Card }) {
  const dim = card.status !== 'ACTIVE'
  return (
    <div className={`pay-card theme-${card.id % 3} ${dim ? 'dim' : ''}`.trim()} role="img" aria-label={`Debit card ending ${card.last4}, ${card.status.toLowerCase()}`}>
      <div className="pc-top">
        <span>BANK</span>
        <span className="pc-chip" />
      </div>
      <div className="pc-number">•••• •••• •••• {card.last4}</div>
      <div className="pc-bottom">
        <div>
          <small>Card holder</small>
          {card.holderName}
        </div>
        <div>
          <small>Expires</small>
          {String(card.expiryMonth).padStart(2, '0')}/{String(card.expiryYear).slice(-2)}
        </div>
      </div>
      {card.status !== 'ACTIVE' && (
        <span className="pc-badge">
          <Badge tone={card.status === 'FROZEN' ? 'info' : 'neutral'} icon={card.status === 'FROZEN' ? 'snowflake' : 'lock'}>
            {card.status === 'FROZEN' ? 'Frozen' : 'Cancelled'}
          </Badge>
        </span>
      )}
    </div>
  )
}
