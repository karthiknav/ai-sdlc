import { useState } from 'react'
import { PayCard } from '@/features/cards'
import { GoalRing } from '@/features/goals'
import {
  Alert, Avatar, Badge, Button, Card, Delta, DonutChart, EmptyState, FormModal, Icon, MoneyField, PageHeader, ProgressBar, Segmented,
  SelectField, Skeleton, Sparkline, Stat, TextField, TrendChart, foldSlices, seriesColor, useToast, type IconName,
} from '@/shared/ui'

const TOKENS = ['--primary', '--primary-soft', '--success', '--danger', '--warning', '--info', '--surface', '--surface-2', '--border', '--text', '--muted']
const ICONS: IconName[] = ['dashboard', 'wallet', 'activity', 'send', 'users', 'card', 'target', 'settings', 'palette', 'plus', 'search', 'download', 'snowflake', 'trash', 'edit', 'lock', 'star', 'receipt', 'trending', 'calendar']

const money = (v: number) => `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
const sample = Array.from({ length: 30 }, (_, i) => ({
  label: `Day ${i + 1}`,
  values: [Math.round(900 + 700 * Math.sin(i / 4) + (i % 7 === 0 ? 1500 : 0)), Math.round(700 + 400 * Math.cos(i / 3) + (i % 5 === 0 ? 500 : 0))],
}))
const categories = [
  { label: 'Rent', value: 3450 }, { label: 'Groceries', value: 1280 }, { label: 'Dining', value: 640 }, { label: 'Transport', value: 310 },
  { label: 'Shopping', value: 420 }, { label: 'Utilities', value: 250 }, { label: 'Health', value: 120 }, { label: 'Travel', value: 90 }, { label: 'Education', value: 60 },
]

const demoCard = { id: 0, accountId: 1, accountNumber: 'BK0000000001', holderName: 'Ada Lovelace', currency: 'USD', last4: '4242', expiryMonth: 8, expiryYear: 2030, status: 'ACTIVE' as const, monthlyLimit: 1500, spentThisMonth: 420, createdAt: '' }

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <Card title={title}>{children}</Card>
}

/** A living style guide: every shared component and token in every state, with no backend needed. */
export function DesignPage() {
  const [dialog, setDialog] = useState(false)
  const [period, setPeriod] = useState(30)
  const toast = useToast()

  return (
    <>
      <PageHeader title="Design system" description="The building blocks every screen is made from. Switch the theme in the top bar to check dark mode." />
      <div className="stack">
        <Section title="Colour tokens">
          <div className="swatch-grid">
            {TOKENS.map((t) => (
              <div className="sw" key={t}>
                <i style={{ background: `var(${t})` }} />
                <span>{t}</span>
              </div>
            ))}
          </div>
          <p className="muted" style={{ margin: '1rem 0 0.5rem' }}>Chart series (fixed order, never cycled)</p>
          <div className="row">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <span key={n} className="row" style={{ gap: '0.35rem' }}><i className="swatch" style={{ background: seriesColor(n) }} />{n}</span>)}
          </div>
        </Section>

        <Section title="Typography">
          <div className="stack-sm">
            <h1>Heading 1 · Balance overview</h1>
            <h2>Heading 2 · Recent activity</h2>
            <h3>Heading 3 · Account details</h3>
            <p>Body text. Money is shown with tabular figures: <strong style={{ fontVariantNumeric: 'tabular-nums' }}>$1,234,567.89</strong></p>
            <p className="muted">Muted helper text for hints and secondary information.</p>
            <p className="mono">BK0123456789 · monospace for identifiers</p>
          </div>
        </Section>

        <Section title="Buttons">
          <div className="stack">
            <div className="row">
              <Button variant="primary" icon="plus">Primary</Button>
              <Button>Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger" icon="trash">Danger</Button>
              <Button variant="danger-soft">Danger soft</Button>
              <Button variant="primary" pending>Pending</Button>
              <Button disabled>Disabled</Button>
            </div>
            <div className="row">
              <Button size="sm" variant="primary">Small</Button>
              <Button size="sm" icon="download">Small with icon</Button>
              <Button size="sm" icon="edit" aria-label="Edit" />
            </div>
          </div>
        </Section>

        <div className="grid cols-2">
          <Section title="Form fields">
            <div className="stack">
              <TextField label="Text field" placeholder="Ada Lovelace" hint="A hint under the field" />
              <TextField label="With an error" defaultValue="BK12" error="must look like BK0123456789" />
              <MoneyField label="Amount" defaultValue="25.00" />
              <SelectField label="Select"><option>USD</option><option>EUR</option></SelectField>
              <Segmented label="Period" value={period} options={[{ value: 7, label: '7 days' }, { value: 30, label: '30 days' }, { value: 90, label: '90 days' }]} onChange={setPeriod} />
            </div>
          </Section>
          <Section title="Feedback">
            <div className="stack">
              <div className="row">
                <Badge>Neutral</Badge><Badge tone="success">Success</Badge><Badge tone="danger">Danger</Badge>
                <Badge tone="warning">Warning</Badge><Badge tone="info" icon="snowflake">Frozen</Badge><Badge tone="primary">Primary</Badge>
              </div>
              <Alert tone="error">Account BK0123456789 has insufficient funds</Alert>
              <Alert tone="success">Transfer completed</Alert>
              <Alert tone="info">This account is frozen.</Alert>
              <Alert tone="warning">Spending is above income this month.</Alert>
              <ProgressBar label="Example" value={64} />
              <ProgressBar label="Warning" value={86} tone="warning" />
              <div className="row">
                <Button onClick={() => toast.success('Saved successfully')}>Show success toast</Button>
                <Button onClick={() => toast.error('Something went wrong')}>Show error toast</Button>
                <Button onClick={() => setDialog(true)}>Open dialog</Button>
              </div>
            </div>
          </Section>
        </div>

        <div className="grid cols-4">
          <Stat label="Balance" icon="wallet" value="$12,480.00" foot="3 accounts" />
          <Stat label="Income" icon="arrowDownLeft" value="$5,700.00" foot={<><Delta percent={12} /> vs previous</>} />
          <Stat label="Spending" icon="arrowUpRight" value="$3,120.40" foot={<><Delta percent={-8} goodWhen="down" /> vs previous</>} />
          <Stat loading label="Loading state" icon="info" value="" />
        </div>

        <div className="grid cols-3">
          <Card className="span-2" title="Trend chart">
            <TrendChart title="Sample income and spending" series={[{ name: 'Income', color: seriesColor(1) }, { name: 'Spending', color: seriesColor(2) }]} points={sample} format={money} />
          </Card>
          <Card title="Donut chart">
            <DonutChart title="Sample categories" slices={foldSlices(categories)} format={money} centerLabel="Spent" />
          </Card>
        </div>

        <div className="grid cols-3">
          <Section title="Payment card">
            <PayCard card={demoCard} />
          </Section>
          <Section title="Progress and sparkline">
            <div className="row" style={{ gap: '1.25rem' }}>
              <GoalRing percent={42} label="Sample" />
              <GoalRing percent={100} done label="Done" />
              <Sparkline label="Sample trend" values={sample.map((p) => p.values[0])} />
            </div>
          </Section>
          <Section title="Avatars and icons">
            <div className="row" style={{ marginBottom: '1rem' }}>
              <Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" /><Avatar name="Alan Turing" /><Avatar name="Margaret Hamilton" size="sm" />
            </div>
            <div className="row" style={{ gap: '0.9rem' }}>
              {ICONS.map((i) => <span key={i} title={i}><Icon name={i} /></span>)}
            </div>
          </Section>
        </div>

        <div className="grid cols-2">
          <Section title="Empty state"><EmptyState icon="wallet" title="No accounts yet" action={<Button variant="primary">Open an account</Button>}>Open an account to start.</EmptyState></Section>
          <Section title="Loading skeleton">
            <div className="stack-sm"><Skeleton height="2.6rem" /><Skeleton height="2.6rem" /><Skeleton height="2.6rem" width="70%" /></div>
          </Section>
        </div>
      </div>

      {dialog && (
        <FormModal title="Example dialog" description="Dialogs trap focus, close on Escape and return focus." submitLabel="Save" onClose={() => setDialog(false)} onSubmit={() => { setDialog(false); toast.success('Saved') }}>
          <TextField label="Name" />
        </FormModal>
      )}
    </>
  )
}
