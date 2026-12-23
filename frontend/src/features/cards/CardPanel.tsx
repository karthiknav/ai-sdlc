import { useState } from 'react'
import { formatMoney } from '@/shared/format'
import { useMutation } from '@/shared/hooks/useMutation'
import { Badge, Button, ConfirmDialog, ErrorMessage, Icon, Menu, ProgressBar, useToast } from '@/shared/ui'
import { cancelCard, freezeCard, unfreezeCard } from './api'
import { LimitDialog, PurchaseDialog, PurchasesDialog } from './dialogs'
import { PayCard } from './PayCard'
import type { Card } from './types'

/** A card picture with its limit meter and every action that applies to its current status. */
export function CardPanel({ card, accountLabel }: { card: Card; accountLabel?: string }) {
  const [dialog, setDialog] = useState<'limit' | 'purchase' | 'history' | 'cancel' | null>(null)
  const toast = useToast()
  const toggle = useMutation(() => (card.status === 'ACTIVE' ? freezeCard(card.id) : unfreezeCard(card.id)))
  const cancel = useMutation(() => cancelCard(card.id))
  const close = () => setDialog(null)

  const limit = card.monthlyLimit
  const used = limit ? (card.spentThisMonth / limit) * 100 : 0
  const live = card.status !== 'CANCELLED'

  return (
    <div className="stack-sm">
      <PayCard card={card} />
      <div className="card" style={{ padding: '0.9rem 1rem' }}>
        <div className="row" style={{ marginBottom: '0.6rem' }}>
          {accountLabel && <strong style={{ flex: 1 }}>{accountLabel}</strong>}
          {card.status === 'ACTIVE' && <Badge tone="success">Active</Badge>}
        </div>
        <div className="muted" style={{ fontSize: '0.82rem', marginBottom: '0.35rem' }}>
          {formatMoney(card.spentThisMonth, card.currency)} spent this month{limit ? ` of ${formatMoney(limit, card.currency)}` : ' · no limit'}
        </div>
        {limit ? <ProgressBar label={`Monthly limit used on card ${card.last4}`} value={used} tone={used >= 100 ? 'danger' : used >= 80 ? 'warning' : undefined} /> : <div style={{ height: '0.55rem' }} />}
        <ErrorMessage error={toggle.error} />
        <div className="row nowrap" style={{ marginTop: '0.9rem', gap: '0.4rem' }}>
          {live && (
            <Button size="sm" icon="snowflake" pending={toggle.pending} onClick={async () => (await toggle.run(undefined)) && toast.success(card.status === 'ACTIVE' ? 'Card frozen' : 'Card unfrozen')}>
              {card.status === 'ACTIVE' ? 'Freeze' : 'Unfreeze'}
            </Button>
          )}
          {live && <Button size="sm" icon="sliders" onClick={() => setDialog('limit')}>Limit</Button>}
          {card.status === 'ACTIVE' && <Button size="sm" icon="card" onClick={() => setDialog('purchase')}>Spend</Button>}
                    <span className="spacer" />
          <Menu
            label={`More actions for card ending ${card.last4}`}
            variant="ghost"
            size="sm"
            trigger={<Icon name="more" size={16} />}
            entries={[
              { label: 'Purchases', icon: 'receipt', onSelect: () => setDialog('history') },
              ...(live ? [{ kind: 'separator' as const }, { label: 'Cancel card', icon: 'lock' as const, danger: true, onSelect: () => setDialog('cancel') }] : []),
            ]}
          />
        </div>
      </div>

      {dialog === 'limit' && <LimitDialog card={card} onClose={close} onDone={close} />}
      {dialog === 'purchase' && <PurchaseDialog card={card} onClose={close} onDone={close} />}
      {dialog === 'history' && <PurchasesDialog card={card} onClose={close} />}
      {dialog === 'cancel' && (
        <ConfirmDialog
          danger
          title={`Cancel card ending ${card.last4}?`}
          message="A cancelled card can never be used again. You can issue a new one at any time."
          confirmLabel="Cancel card"
          pending={cancel.pending}
          error={cancel.error}
          onClose={close}
          onConfirm={async () => {
            if (await cancel.run(undefined)) {
              toast.success('Card cancelled')
              close()
            }
          }}
        />
      )}
    </div>
  )
}
