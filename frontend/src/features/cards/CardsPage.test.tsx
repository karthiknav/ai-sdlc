import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/test/mockApi'
import { account, renderPage } from '@/test/render'
import { CardsPage } from './CardsPage'

const card = (over = {}) => ({
  id: 1, accountId: 1, accountNumber: 'BK1', holderName: 'Ada Lovelace', currency: 'USD', last4: '4242', expiryMonth: 8, expiryYear: 2030,
  status: 'ACTIVE', monthlyLimit: 1000, spentThisMonth: 250, createdAt: '', ...over,
})

describe('CardsPage', () => {
  it('shows only the masked number and the limit usage', async () => {
    mockApi({ 'GET /cards': () => ({ body: [card()] }), 'GET /accounts': () => ({ body: [account({ nickname: 'Everyday' })] }) })
    renderPage(<CardsPage />)
    expect(await screen.findByRole('img', { name: /ending 4242, active/ })).toBeInTheDocument()
    expect(screen.getByText('•••• •••• •••• 4242')).toBeInTheDocument()
    expect(screen.getByText('$250.00 spent this month of $1,000.00')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25')
  })

  it('freezes a card and offers to unfreeze it', async () => {
    let current = card()
    mockApi({
      'GET /cards': () => ({ body: [current] }),
      'GET /accounts': () => ({ body: [account()] }),
      'POST /cards/1/freeze': () => {
        current = card({ status: 'FROZEN' })
        return { body: current }
      },
    })
    renderPage(<CardsPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Freeze' }))
    expect(await screen.findByRole('button', { name: 'Unfreeze' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /frozen/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Spend' })).not.toBeInTheDocument()
  })

  it('shows the limit error when a purchase is refused', async () => {
    mockApi({
      'GET /cards': () => ({ body: [card()] }),
      'GET /accounts': () => ({ body: [account()] }),
      'GET /transactions/categories': () => ({ body: ['SHOPPING'] }),
      'POST /cards/1/purchases': () => ({ status: 422, body: { detail: 'This purchase would exceed the monthly limit of 1000.00', code: 'CARD_LIMIT_EXCEEDED' } }),
    })
    renderPage(<CardsPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Spend' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.type(within(dialog).getByLabelText('Amount'), '900')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Pay' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('exceed the monthly limit')
  })

  it('issues a card for the chosen account', async () => {
    const { calls } = mockApi({
      'GET /cards': () => ({ body: [] }),
      'GET /accounts': () => ({ body: [account({ nickname: 'Everyday' })] }),
      'POST /cards': () => ({ status: 201, body: card() }),
    })
    renderPage(<CardsPage />, '/cards?new=1')
    const dialog = await screen.findByRole('dialog')
    await screen.findByRole('option', { name: /Everyday/ })
    await userEvent.type(within(dialog).getByLabelText('Monthly spending limit'), '500')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Issue card' }))
    await screen.findByText('No cards yet')
    expect(calls.find((c) => c.key === 'POST /cards')?.body).toEqual({ accountId: 1, monthlyLimit: 500 })
  })
})
