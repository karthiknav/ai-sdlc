import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/test/mockApi'
import { account, renderPage } from '@/test/render'
import { ActivityPage } from './ActivityPage'

const tx = (over = {}) => ({
  id: 1, accountId: 1, type: 'DEPOSIT', amount: 100, balanceAfter: 100, description: 'Opening', category: null, transferId: null, createdAt: '2026-01-01T00:00:00Z', ...over,
})
const page = (items: unknown[], extra = {}) => ({ items, page: 0, size: 15, totalItems: items.length, totalPages: 1, ...extra })

describe('ActivityPage', () => {
  it('lists transactions with direction, category and balance', async () => {
    mockApi({
      'GET /accounts': () => ({ body: [account({ nickname: 'Everyday' })] }),
      'GET /transactions/categories': () => ({ body: ['GROCERIES'] }),
      'GET /transactions': () => ({ body: page([tx(), tx({ id: 2, type: 'WITHDRAWAL', amount: 25.5, balanceAfter: 74.5, description: 'Whole Foods', category: 'GROCERIES' })]) }),
    })
    renderPage(<ActivityPage />)

    expect(await screen.findByText('Opening')).toBeInTheDocument()
    expect(screen.getByText('+$100.00')).toBeInTheDocument()
    expect(screen.getByText('−$25.50')).toBeInTheDocument()
    expect(screen.getByText('Groceries', { selector: '.badge' })).toBeInTheDocument()
    expect(screen.getByText('1–2 of 2')).toBeInTheDocument()
  })

  it('sends the chosen filters to the backend and returns to page one', async () => {
    const { calls } = mockApi({
      'GET /accounts': () => ({ body: [account()] }),
      'GET /transactions/categories': () => ({ body: ['GROCERIES', 'RENT'] }),
      'GET /transactions': () => ({ body: page([tx()]) }),
    })
    renderPage(<ActivityPage />)
    await screen.findByText('Opening')

    await userEvent.selectOptions(screen.getByLabelText('Type'), 'WITHDRAWAL')
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'RENT')

    await screen.findByText('Opening')
    const last = [...calls].reverse().find((c) => c.key === 'GET /transactions')!
    expect(last.query.get('type')).toBe('WITHDRAWAL')
    expect(last.query.get('category')).toBe('RENT')
    expect(last.query.get('page')).toBe('0')
  })

  it('pages through results', async () => {
    const { calls } = mockApi({
      'GET /accounts': () => ({ body: [account()] }),
      'GET /transactions/categories': () => ({ body: [] }),
      'GET /transactions': (_b, q) => ({ body: page([tx({ id: Number(q.get('page')) + 1, description: `Row on page ${q.get('page')}` })], { page: Number(q.get('page')), size: 1, totalItems: 3, totalPages: 3 }) }),
    })
    renderPage(<ActivityPage />)
    expect(await screen.findByText('Row on page 0')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(await screen.findByText('Row on page 1')).toBeInTheDocument()
    expect(calls.some((c) => c.query.get('page') === '1')).toBe(true)
  })

  it('shows an empty state with a way to clear filters', async () => {
    mockApi({
      'GET /accounts': () => ({ body: [account()] }),
      'GET /transactions/categories': () => ({ body: [] }),
      'GET /transactions': () => ({ body: page([], { totalPages: 0 }) }),
    })
    renderPage(<ActivityPage />, '/activity?account=1')
    expect(await screen.findByText('No transactions match')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(await screen.findByText('No transactions yet')).toBeInTheDocument()
  })

  it('deposits through the dialog and refreshes the list', async () => {
    let rows = [tx()]
    const { calls } = mockApi({
      'GET /accounts': () => ({ body: [account({ nickname: 'Everyday' })] }),
      'GET /transactions/categories': () => ({ body: ['SALARY'] }),
      'GET /transactions': () => ({ body: page(rows) }),
      'POST /accounts/1/deposits': (body) => {
        rows = [tx({ id: 2, amount: (body as { amount: number }).amount, balanceAfter: 150, description: 'Top up' }), ...rows]
        return { status: 201, body: rows[0] }
      },
    })
    renderPage(<ActivityPage />)
    await screen.findByText('Opening')

    await userEvent.click(screen.getByRole('button', { name: 'Deposit' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.type(within(dialog).getByLabelText('Amount'), '50')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Deposit' }))

    expect(await screen.findByText('Top up')).toBeInTheDocument()
    expect(calls.find((c) => c.key === 'POST /accounts/1/deposits')?.body).toMatchObject({ amount: 50 })
  })

  it('links to a CSV export that carries the current filters', async () => {
    mockApi({
      'GET /accounts': () => ({ body: [account()] }),
      'GET /transactions/categories': () => ({ body: [] }),
      'GET /transactions': () => ({ body: page([tx()]) }),
    })
    renderPage(<ActivityPage />, '/activity?account=1')
    await screen.findByText('Opening')
    expect(screen.getByRole('link', { name: 'Export CSV' })).toHaveAttribute('href', '/api/transactions/export?accountId=1')
  })
})
