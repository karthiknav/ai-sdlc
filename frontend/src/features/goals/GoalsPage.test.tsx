import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/test/mockApi'
import { account, renderPage } from '@/test/render'
import { GoalsPage } from './GoalsPage'

const goal = (over = {}) => ({ id: 1, name: 'Laptop', accountId: 1, currency: 'USD', targetAmount: 2000, savedAmount: 500, percent: 25, completed: false, deadline: null, createdAt: '', ...over })

describe('GoalsPage', () => {
  it('shows progress for each goal', async () => {
    mockApi({ 'GET /goals': () => ({ body: [goal(), goal({ id: 2, name: 'Concert', targetAmount: 100, savedAmount: 100, percent: 100, completed: true })] }), 'GET /accounts': () => ({ body: [account()] }) })
    renderPage(<GoalsPage />)
    expect(await screen.findByRole('img', { name: 'Laptop: 25%' })).toBeInTheDocument()
    expect(screen.getByText('Reached')).toBeInTheDocument()
  })

  it('adds money and shows the new progress', async () => {
    let current = goal()
    const { calls } = mockApi({
      'GET /goals': () => ({ body: [current] }),
      'GET /accounts': () => ({ body: [account()] }),
      'POST /goals/1/contributions': (body) => {
        const saved = current.savedAmount + (body as { amount: number }).amount
        current = goal({ savedAmount: saved, percent: Math.floor((saved / 2000) * 100) })
        return { body: current }
      },
    })
    renderPage(<GoalsPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Add money' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.type(within(dialog).getByLabelText('Amount'), '500')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Set aside' }))

    expect(await screen.findByRole('img', { name: 'Laptop: 50%' })).toBeInTheDocument()
    expect(calls.find((c) => c.key === 'POST /goals/1/contributions')?.body).toEqual({ amount: 500 })
  })

  it('shows the server message when the money is not available', async () => {
    mockApi({
      'GET /goals': () => ({ body: [goal()] }),
      'GET /accounts': () => ({ body: [account()] }),
      'POST /goals/1/contributions': () => ({ status: 422, body: { detail: 'Only 10.00 of the balance is not already set aside', code: 'GOAL_EXCEEDS_AVAILABLE' } }),
    })
    renderPage(<GoalsPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Add money' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.type(within(dialog).getByLabelText('Amount'), '50')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Set aside' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('not already set aside')
  })

  it('creates a goal for an account', async () => {
    const { calls } = mockApi({
      'GET /goals': () => ({ body: [] }),
      'GET /accounts': () => ({ body: [account()] }),
      'POST /goals': () => ({ status: 201, body: goal() }),
    })
    renderPage(<GoalsPage />, '/goals?new=1')
    const dialog = await screen.findByRole('dialog')
    await screen.findAllByRole('option')
    await userEvent.type(within(dialog).getByLabelText('Name'), 'Laptop')
    await userEvent.type(within(dialog).getByLabelText('Target amount'), '2000')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create goal' }))
    await screen.findByText('No goals yet')
    expect(calls.find((c) => c.key === 'POST /goals')?.body).toEqual({ name: 'Laptop', targetAmount: 2000, accountId: 1 })
  })
})
