import { useState } from 'react'
import type { SlotProps } from '@/features/types'
import { useQuery } from '@/shared/hooks/useQuery'
import { Button, Card, EmptyState, ErrorMessage } from '@/shared/ui'
import { listCards } from './api'
import { CardPanel } from './CardPanel'
import { IssueCardDialog } from './dialogs'

/** The cards of one account, on its page. */
export function AccountCards({ accountId }: SlotProps['account.sections']) {
  const cards = useQuery(`cards:account:${accountId}`, () => listCards(accountId))
  const [issuing, setIssuing] = useState(false)
  return (
    <Card title="Cards" actions={<Button size="sm" icon="plus" onClick={() => setIssuing(true)}>Issue card</Button>}>
      <ErrorMessage error={cards.error} />
      {cards.data?.length === 0 && <EmptyState icon="card" title="No cards on this account">Issue a debit card to spend from it.</EmptyState>}
      <div className="grid auto-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(19rem, 1fr))' }}>
        {cards.data?.map((card) => <CardPanel key={card.id} card={card} />)}
      </div>
      {issuing && <IssueCardDialog accountId={accountId} onClose={() => setIssuing(false)} onDone={() => setIssuing(false)} />}
    </Card>
  )
}
