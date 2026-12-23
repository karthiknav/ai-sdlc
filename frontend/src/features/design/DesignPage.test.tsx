import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderPage } from '@/test/render'
import { DesignPage } from './DesignPage'

describe('DesignPage', () => {
  it('renders every shared component without a backend, and opens a dialog', async () => {
    renderPage(<DesignPage />)
    for (const heading of ['Colour tokens', 'Buttons', 'Form fields', 'Trend chart', 'Donut chart', 'Payment card']) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
    }
    await userEvent.click(screen.getByRole('button', { name: 'Open dialog' }))
    expect(await screen.findByRole('dialog', { name: 'Example dialog' })).toBeInTheDocument()
  })
})
