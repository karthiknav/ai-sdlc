import { describe, expect, it } from 'vitest'
import { niceScale } from './scale'

describe('niceScale', () => {
  it('chooses round tick values that cover the maximum', () => {
    expect(niceScale(2870)).toEqual({ max: 3000, ticks: [0, 1000, 2000, 3000] })
    expect(niceScale(100)).toEqual({ max: 100, ticks: [0, 25, 50, 75, 100] })
    expect(niceScale(7)).toEqual({ max: 8, ticks: [0, 2, 4, 6, 8] })
  })

  it('handles an empty chart', () => {
    expect(niceScale(0).max).toBe(1)
  })
})
