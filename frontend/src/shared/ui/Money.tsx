import { formatMoney } from '@/shared/format'

/** Money that reads as in or out at a glance. `signed` adds a + or − in front. */
export function Money({ amount, currency, signed, tone }: { amount: number; currency: string; signed?: 'in' | 'out'; tone?: boolean }) {
  const text = formatMoney(amount, currency)
  const sign = signed === 'in' ? '+' : signed === 'out' ? '−' : ''
  const cls = tone && signed ? (signed === 'in' ? 'success-text' : '') : ''
  return (
    <span className={cls} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {sign}
      {text}
    </span>
  )
}
