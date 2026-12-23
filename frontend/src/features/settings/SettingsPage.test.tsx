import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { SettingsProvider } from '@/shared/theme/SettingsProvider'
import { SettingsPage } from './SettingsPage'

beforeEach(() => {
  window.localStorage.clear()
  delete document.documentElement.dataset.theme
})

function renderSettings() {
  return render(
    <MemoryRouter>
      <SettingsProvider>
        <SettingsPage />
      </SettingsProvider>
    </MemoryRouter>,
  )
}

describe('SettingsPage', () => {
  it('applies and remembers the chosen theme and density', async () => {
    renderSettings()
    await userEvent.click(screen.getByRole('button', { name: 'Dark' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(JSON.parse(window.localStorage.getItem('bank.settings')!)).toMatchObject({ theme: 'dark' })

    await userEvent.click(screen.getByRole('button', { name: 'Compact' }))
    expect(document.documentElement.dataset.density).toBe('compact')
  })

  it('resets to defaults', async () => {
    renderSettings()
    await userEvent.click(screen.getByRole('button', { name: 'Dark' }))
    await userEvent.click(screen.getByRole('button', { name: 'Reset to defaults' }))
    expect(window.localStorage.getItem('bank.settings')).toBeNull()
    expect(screen.getByRole('button', { name: 'System' })).toHaveAttribute('aria-pressed', 'true')
  })
})
