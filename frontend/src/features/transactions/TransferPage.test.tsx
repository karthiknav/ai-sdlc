import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/test/mockApi'
import { account, renderPage } from '@/test/render'
import { TransferPage } from './TransferPage'

const accounts = [
  account({ id: 1, accountNumber: 'BK1', ownerName: 'Ada', balance: 100 }),
  account({ id: 2, accountNumber: 'BK2', ownerName: 'Grace', balance: 0 }),
  account({ id: 3, accountNumber: 'BK3', ownerName: 'Alan', currency: 'EUR', balance: 5 }),
]
const payee = { id: 7, name: 'Margaret', accountNumber: 'BK9', accountId: 9, currency: 'USD', accountStatus: 'ACTIVE', favorite: true, createdAt: '' }

async function fill(amount: string, to = 'a:2') {
  await userEvent.selectOptions(await screen.findByLabelText('From'), '1')
  await userEvent.selectOptions(screen.getByLabelText('To'), to)
  await userEvent.type(screen.getByLabelText('Amount'), amount)
}

const base = {
  'GET /accounts': () => ({ body: accounts }),
  'GET /payees': () => ({ body: [payee] }),
}

describe('TransferPage', () => {
  it('reviews, submits and confirms a transfer', async () => {
    const { calls } = mockApi({
      ...base,
      'POST /transfers': () => ({ status: 201, body: { transferId: 'abcdef12-0000', debit: { amount: 25.5, balanceAfter: 74.5 }, credit: {} } }),
    })
    renderPage(<TransferPage />)
    await fill('25.50')
    await userEvent.click(screen.getByRole('button', { name: 'Review' }))

    expect(await screen.findByText('Review your transfer')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Confirm transfer' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Transfer abcdef12 completed')
    expect(calls.find((c) => c.key === 'POST /transfers')?.body).toEqual({ fromAccountId: 1, toAccountId: 2, amount: 25.5 })
  })

  it('sends to a payee by resolving the payee account', async () => {
    const { calls } = mockApi({
      ...base,
      'POST /transfers': () => ({ status: 201, body: { transferId: 'aaaaaaaa-0000', debit: { amount: 10, balanceAfter: 90 }, credit: {} } }),
    })
    renderPage(<TransferPage />, '/transfer?payee=7&from=1')
    await userEvent.type(await screen.findByLabelText('Amount'), '10')
    await userEvent.click(screen.getByRole('button', { name: 'Review' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm transfer' }))
    await screen.findByRole('status')
    expect(calls.find((c) => c.key === 'POST /transfers')?.body).toMatchObject({ fromAccountId: 1, toAccountId: 9, amount: 10 })
  })

  it('blocks amounts above the balance and cross-currency pairs before asking the server', async () => {
    mockApi(base)
    renderPage(<TransferPage />)
    await fill('500')
    expect(screen.getByText(/more than the available/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Review' })).toBeDisabled()

    await userEvent.selectOptions(screen.getByLabelText('To'), 'a:3')
    expect(screen.getByText(/Cross-currency transfers are not supported \(USD to EUR\)/)).toBeInTheDocument()
  })

  it('shows the business-rule message returned by the server and returns to the form', async () => {
    mockApi({
      ...base,
      'POST /transfers': () => ({ status: 422, body: { title: 'Business rule violated', detail: 'Account BK1 has insufficient funds', code: 'INSUFFICIENT_FUNDS' } }),
    })
    renderPage(<TransferPage />)
    await fill('50')
    await userEvent.click(screen.getByRole('button', { name: 'Review' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm transfer' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('insufficient funds')
    expect(screen.getByRole('button', { name: 'Review' })).toBeInTheDocument()
  })
})
