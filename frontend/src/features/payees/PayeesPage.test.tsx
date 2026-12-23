import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/test/mockApi'
import { renderPage } from '@/test/render'
import { PayeesPage } from './PayeesPage'

const payee = (over = {}) => ({ id: 1, name: 'Grace Hopper', accountNumber: 'BK0000000002', accountId: 2, currency: 'USD', accountStatus: 'ACTIVE', favorite: false, createdAt: '', ...over })

describe('PayeesPage', () => {
  it('lists payees with a send link', async () => {
    mockApi({ 'GET /payees': () => ({ body: [payee()] }) })
    renderPage(<PayeesPage />)
    expect(await screen.findByText('Grace Hopper')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Send' })).toHaveAttribute('href', '/transfer?payee=1')
  })

  it('adds a payee and shows the server message for an unknown number', async () => {
    let attempts = 0
    const { calls } = mockApi({
      'GET /payees': () => ({ body: [] }),
      'POST /payees': () => {
        attempts += 1
        return attempts === 1
          ? { status: 422, body: { detail: 'No account has number BK0000000099', code: 'UNKNOWN_ACCOUNT_NUMBER' } }
          : { status: 201, body: payee() }
      },
    })
    renderPage(<PayeesPage />, '/payees?new=1')
    const dialog = await screen.findByRole('dialog')
    await userEvent.type(within(dialog).getByLabelText('Name'), 'Grace Hopper')
    await userEvent.type(within(dialog).getByLabelText('Account number'), 'bk0000000099')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add payee' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('No account has number')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Add payee' }))
    await screen.findByText('No payees yet')
    expect(calls.filter((c) => c.key === 'POST /payees')[0].body).toEqual({ name: 'Grace Hopper', accountNumber: 'BK0000000099' })
  })

  it('marks a favourite and deletes after confirmation', async () => {
    let rows = [payee()]
    const { calls } = mockApi({
      'GET /payees': () => ({ body: rows }),
      'PATCH /payees/1': (body) => {
        rows = [payee(body as object)]
        return { body: rows[0] }
      },
      'DELETE /payees/1': () => {
        rows = []
        return { status: 204 }
      },
    })
    renderPage(<PayeesPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Add Grace Hopper to favourites' }))
    expect(await screen.findByRole('button', { name: 'Remove Grace Hopper from favourites' })).toHaveAttribute('aria-pressed', 'true')
    expect(calls.find((c) => c.key === 'PATCH /payees/1')?.body).toEqual({ favorite: true })

    await userEvent.click(screen.getByRole('button', { name: 'Delete Grace Hopper' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete payee' }))
    expect(await screen.findByText('No payees yet')).toBeInTheDocument()
  })
})
