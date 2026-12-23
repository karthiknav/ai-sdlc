import { describe, expect, it } from 'vitest'
import { avatarColor, formatDay, formatMoney, formatRelative, humanize, initials, percentChange } from './format'

describe('format helpers', () => {
  it('formats money per currency', () => {
    expect(formatMoney(1234.5, 'USD')).toBe('$1,234.50')
    expect(formatMoney(5, 'EUR')).toBe('€5.00')
  })

  it('humanizes backend codes and builds initials', () => {
    expect(humanize('TRANSFER_OUT')).toBe('Transfer out')
    expect(initials('Ada King Lovelace')).toBe('AL')
    expect(initials('  ')).toBe('?')
  })

  it('gives the same avatar colour to the same name', () => {
    expect(avatarColor('Ada')).toBe(avatarColor('Ada'))
    expect(avatarColor('Ada')).not.toBe(avatarColor('Grace'))
  })

  it('computes percent change and refuses to divide by zero', () => {
    expect(percentChange(150, 100)).toBe(50)
    expect(percentChange(50, 100)).toBe(-50)
    expect(percentChange(10, 0)).toBeNull()
  })

  it('formats relative times and calendar days without timezone shifts', () => {
    const now = new Date('2026-01-10T12:00:00Z')
    expect(formatRelative('2026-01-10T11:00:00Z', now)).toBe('1 hour ago')
    expect(formatRelative('2026-01-09T12:00:00Z', now)).toBe('yesterday')
    expect(formatDay('2026-03-05')).toMatch(/5/)
  })
})
