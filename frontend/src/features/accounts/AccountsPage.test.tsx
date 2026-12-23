import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/test/mockApi'
import { account, renderPage } from '@/test/render'
import { AccountsPage } from './AccountsPage'

const ada = account()
const grace = account({ id: 2, accountNumber: 'BK0000000002', ownerName: 'Grace Hopper', nickname: 'Studio', currency: 'EUR', balance: 80, status: 'FROZEN' })

describe('AccountsPage', () => {
  it('lists accounts with formatted balances, nicknames and status', async () => {
    mockApi({ 'GET /accounts': () => ({ body: [ada, grace] }) })
    renderPage(<AccountsPage />)
    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument()
    expect(within(screen.getByRole('link', { name: /Ada Lovelace/ })).getByText('$1,250.50')).toBeInTheDocument()
    expect(screen.getByText('Studio')).toBeInTheDocument()
    expect(screen.getByText('Frozen', { selector: '.badge' })).toBeInTheDocument()
  })

  it('filters by search text and currency', async () => {
    mockApi({ 'GET /accounts': () => ({ body: [ada, grace] }) })
    renderPage(<AccountsPage />)
    await screen.findByText('Ada Lovelace')

    await userEvent.type(screen.getByLabelText('Search accounts'), 'studio')
    expect(screen.queryByText('Ada Lovelace')).not.toBeInTheDocument()
    expect(screen.getByText('Studio')).toBeInTheDocument()

    await userEvent.clear(screen.getByLabelText('Search accounts'))
    await userEvent.selectOptions(screen.getByLabelText('Currency'), 'USD')
    expect(screen.queryByText('Studio')).not.toBeInTheDocument()
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument()
  })

  it('opens an account from the dialog and reloads the list', async () => {
    let accounts = [ada]
    const { calls } = mockApi({
      'GET /accounts': () => ({ body: accounts }),
      'POST /accounts': (body) => {
        const input = body as { ownerName: string }
        const created = account({ id: 3, accountNumber: 'BK0000000003', ownerName: input.ownerName, balance: 0 })
        accounts = [...accounts, created]
        return { status: 201, body: created }
      },
    })
    renderPage(<AccountsPage />)
    await screen.findByText('Ada Lovelace')

    await userEvent.click(screen.getByRole('button', { name: 'Open account' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.type(within(dialog).getByLabelText('Owner name'), 'Margaret Hamilton')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Open account' }))

    expect(await screen.findByText('Margaret Hamilton')).toBeInTheDocument()
    expect(calls.find((c) => c.key === 'POST /accounts')?.body).toEqual({ ownerName: 'Margaret Hamilton', currency: 'USD' })
  })

  it('shows the server error inside the dialog when opening fails', async () => {
    mockApi({
      'GET /accounts': () => ({ body: [] }),
      'POST /accounts': () => ({ status: 400, body: { title: 'Invalid request', detail: 'Validation failed' } }),
    })
    renderPage(<AccountsPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Open your first account' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.type(within(dialog).getByLabelText('Owner name'), 'X')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Open account' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Validation failed')
  })

  it('opens the dialog straight away for ?new=1 and closes it with Escape', async () => {
    mockApi({ 'GET /accounts': () => ({ body: [] }) })
    renderPage(<AccountsPage />, '/accounts?new=1')
    expect(await screen.findByRole('dialog', { name: 'Open an account' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
