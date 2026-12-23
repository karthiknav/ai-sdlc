import { useSearchParams } from 'react-router-dom'
import { accountName, useAccounts } from '@/features/accounts'
import { useQuery } from '@/shared/hooks/useQuery'
import { Button, Card, EmptyState, ErrorMessage, PageHeader, SkeletonRows } from '@/shared/ui'
import { listCards } from './api'
import { CardPanel } from './CardPanel'
import { IssueCardDialog } from './dialogs'

export function CardsPage() {
  const cards = useQuery('cards', () => listCards())
  const accounts = useAccounts()
  const [params, setParams] = useSearchParams()
  const names = new Map((accounts.data ?? []).map((a) => [a.id, accountName(a)]))
  const closeDialog = () => setParams({}, { replace: true })

  return (
    <>
      <PageHeader
        title="Cards"
        description="Freeze a card in one tap, cap what it can spend, and see how it behaves."
        actions={<Button variant="primary" icon="plus" onClick={() => setParams({ new: '1' })}>Issue card</Button>}
      />
      <ErrorMessage error={cards.error} />
      {!cards.data && cards.loading && <SkeletonRows rows={2} />}
      {cards.data?.length === 0 && (
        <Card>
          <EmptyState icon="card" title="No cards yet" action={<Button variant="primary" onClick={() => setParams({ new: '1' })}>Issue your first card</Button>}>
            A debit card spends directly from an account.
          </EmptyState>
        </Card>
      )}
      <div className="grid auto-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(20rem, 1fr))' }}>
        {cards.data?.map((card) => (
          <CardPanel key={card.id} card={card} accountLabel={names.get(card.accountId)} />
        ))}
      </div>
      {params.get('new') === '1' && <IssueCardDialog onClose={closeDialog} onDone={closeDialog} />}
    </>
  )
}
