import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/test/mockApi'
import { account, renderPage } from '@/test/render'
import { AccountDetailPage } from './AccountDetailPage'

function page() {
  return renderPage(
    <Routes>
      <Route path="/accounts/:id" element={<AccountDetailPage />} />
    </Routes>,
    '/accounts/1',
  )
}

describe('AccountDetailPage', () => {
  it('shows the balance and freezes the account after confirmation', async () => {
    let current = account({ nickname: 'Everyday' })
    mockApi({
      'GET /accounts/1': () => ({ body: current }),
      'GET /accounts': () => ({ body: [current] }),
      'GET /accounts/1/transactions': () => ({ body: [] }),
      'GET /cards': () => ({ body: [] }),
      'GET /goals': () => ({ body: [] }),
      'POST /accounts/1/freeze': () => {
        current = { ...current, status: 'FROZEN' }
        return { body: current }
      },
    })
    page()

    expect(await screen.findByLabelText('Balance')).toHaveTextContent('$1,250.50')
    expect(screen.getByRole('heading', { name: 'Everyday' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Account options' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Freeze account' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Freeze account' }))

    expect(await screen.findByText(/This account is frozen/)).toBeInTheDocument()
  })

  it('explains when the account does not exist', async () => {
    mockApi({ 'GET /accounts/1': () => ({ status: 404, body: { title: 'Not found', detail: 'Account 1 not found' } }) })
    page()
    expect(await screen.findByText('Account 1 not found')).toBeInTheDocument()
  })

  it('shows the server message when closing a non-empty account is refused', async () => {
    mockApi({
      'GET /accounts/1': () => ({ body: account() }),
      'GET /accounts': () => ({ body: [account()] }),
      'GET /accounts/1/transactions': () => ({ body: [] }),
      'GET /cards': () => ({ body: [] }),
      'GET /goals': () => ({ body: [] }),
      'POST /accounts/1/close': () => ({ status: 422, body: { detail: 'Account BK0000000001 still holds money', code: 'ACCOUNT_NOT_EMPTY' } }),
    })
    page()
    await screen.findByLabelText('Balance')
    await userEvent.click(screen.getByRole('button', { name: 'Account options' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Close account' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close account' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('still holds money')
  })
})
