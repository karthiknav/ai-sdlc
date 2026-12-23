import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Slot } from '@/features/Slot'
import { formatDay, formatMoney, formatRelative, humanize, percentChange } from '@/shared/format'
import { useQuery } from '@/shared/hooks/useQuery'
import { useSettings } from '@/shared/theme/SettingsProvider'
import { ButtonLink, Card, Delta, DonutChart, EmptyState, ErrorMessage, Icon, PageHeader, Segmented, SelectField, Skeleton, Stat, TrendChart, foldSlices, seriesColor } from '@/shared/ui'
import { getDashboard } from './api'

const PERIODS = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
]

export function DashboardPage() {
  const { settings } = useSettings()
  const [days, setDays] = useState(30)
  const [currency, setCurrency] = useState<string | undefined>(settings.defaultCurrency ?? undefined)
  const dashboard = useQuery(`dashboard:${currency}:${days}`, () => getDashboard(currency, days))
  const d = dashboard.data
  const cur = d?.currency ?? currency ?? 'USD'
  const total = d?.totals.find((t) => t.currency === cur)
  const money = (v: number) => formatMoney(v, cur)

  return (
    <>
      <PageHeader
        title="Overview"
        description="Balances, cash flow and what needs attention."
        actions={
          <>
            {d && d.totals.length > 1 && (
              <SelectField label="Currency" value={cur} onChange={(e) => setCurrency(e.target.value)} aria-label="Currency">
                {d.totals.map((t) => (
                  <option key={t.currency}>{t.currency}</option>
                ))}
              </SelectField>
            )}
            <Segmented label="Period" value={days} options={PERIODS} onChange={setDays} />
          </>
        }
      />
      <ErrorMessage error={dashboard.error} />

      {d && d.accountCount === 0 && (
        <Card>
          <EmptyState icon="wallet" title="Welcome to Bank" action={<ButtonLink to="/accounts?new=1" variant="primary" icon="plus">Open an account</ButtonLink>}>
            Open an account to see balances, cash flow and spending here.
          </EmptyState>
        </Card>
      )}

      {(!d || d.accountCount > 0) && (
        <div className="stack" style={{ gap: '1rem' }}>
          <div className="grid cols-4">
            <Stat loading={!d} label={`Balance (${cur})`} icon="wallet" value={money(total?.balance ?? 0)} foot={d && `${total?.accountCount ?? 0} account${total?.accountCount === 1 ? '' : 's'}${d.frozenAccountCount ? ` · ${d.frozenAccountCount} frozen` : ''}`} />
            <Stat loading={!d} label="Income" icon="arrowDownLeft" value={money(d?.income ?? 0)} foot={d && <><Delta percent={percentChange(d.income, d.previousIncome)} /> vs previous {d.days} days</>} />
            <Stat loading={!d} label="Spending" icon="arrowUpRight" value={money(d?.spending ?? 0)} foot={d && <><Delta percent={percentChange(d.spending, d.previousSpending)} goodWhen="down" /> vs previous {d.days} days</>} />
            <Stat loading={!d} label="Net cash flow" icon="trending" value={d ? `${d.income - d.spending >= 0 ? '+' : '−'}${money(Math.abs(d.income - d.spending))}` : ''} foot={d && (d.income >= d.spending ? 'You are saving money' : 'Spending exceeds income')} />
          </div>

          <div className="grid cols-3">
            <Card
              className="span-2"
              id="cashflow"
              title="Cash flow"
              actions={
                <div className="legend" aria-label="Legend">
                  <span><i className="swatch" style={{ background: seriesColor(1) }} />Income</span>
                  <span><i className="swatch" style={{ background: seriesColor(2) }} />Spending</span>
                </div>
              }
            >
              {!d ? (
                <Skeleton height="15rem" />
              ) : (
                <TrendChart
                  title={`Daily income and spending, last ${d.days} days`}
                  series={[{ name: 'Income', color: seriesColor(1) }, { name: 'Spending', color: seriesColor(2) }]}
                  points={d.daily.map((p) => ({ label: formatDay(p.date), values: [p.income, p.spending] }))}
                  format={money}
                />
              )}
            </Card>
            <Card id="categories" title="Spending by category">
              {!d ? (
                <Skeleton height="11rem" />
              ) : d.spendingByCategory.length === 0 ? (
                <EmptyState icon="activity" title="No spending in this period" />
              ) : (
                <DonutChart
                  title="Spending by category"
                  centerLabel="Spent"
                  format={money}
                  slices={foldSlices(d.spendingByCategory.map((c) => ({ label: humanize(c.category), value: c.amount })))}
                />
              )}
            </Card>
          </div>

          <div className="grid cols-3">
            <Card className="span-2" id="recent" title="Recent activity" actions={<Link to="/activity">View all</Link>} flush>
              {!d && <div style={{ padding: '0 1.25rem 1.25rem' }}><Skeleton height="12rem" /></div>}
              {d && d.recent.length === 0 && <EmptyState icon="activity" title="Nothing yet" />}
              {d && d.recent.length > 0 && (
                <ul className="list">
                  {d.recent.map(({ transaction: tx, accountName, currency: c }) => {
                    const incoming = tx.type === 'DEPOSIT' || tx.type === 'TRANSFER_IN'
                    const transfer = tx.type.startsWith('TRANSFER')
                    return (
                      <li key={tx.id}>
                        <span className={`icon-chip ${transfer ? 'move' : incoming ? 'in' : 'out'}`}>
                          <Icon name={transfer ? 'send' : incoming ? 'arrowDownLeft' : 'arrowUpRight'} size={16} />
                        </span>
                        <div className="grow">
                          <div className="title">{tx.description || humanize(tx.type)}</div>
                          <div className="sub">{accountName} · {formatRelative(tx.createdAt)}</div>
                        </div>
                        <strong className={incoming ? 'success-text' : ''} style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {incoming ? '+' : '−'}{formatMoney(tx.amount, c)}
                        </strong>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>
            <div className="stack">
              <Slot name="dashboard.widgets" props={{}} />
              <Card title="Need something?">
                <div className="stack-sm">
                  <ButtonLink to="/transfer" icon="send" block>Send money</ButtonLink>
                  <ButtonLink to="/accounts?new=1" icon="plus" block>Open an account</ButtonLink>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
