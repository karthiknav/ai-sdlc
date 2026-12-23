// Takes a screenshot of every screen so a change can be confirmed by eye.
//
//   npm run screenshots                       (dev server and backend must be running)
//   BASE_URL=http://localhost:5173 OUT=../docs/screenshots npm run screenshots
//
// It drives an installed Edge or Chrome through playwright-core, so nothing is downloaded.
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright-core'

const BASE = process.env.BASE_URL ?? 'http://localhost:5173'
const OUT = resolve(process.env.OUT ?? '../docs/screenshots')
mkdirSync(OUT, { recursive: true })

async function launch() {
  for (const channel of ['msedge', 'chrome']) {
    try {
      return await chromium.launch({ channel })
    } catch {
      // try the next browser
    }
  }
  throw new Error('No Edge or Chrome found. Install one of them.')
}

const browser = await launch()
const accounts = await (await fetch(`${BASE}/api/accounts`)).json()
const firstActive = accounts.find((a) => a.status === 'ACTIVE') ?? accounts[0]

/** Each shot: file name, path, optional theme/viewport, optional steps to run before the picture. */
const shots = [
  { name: 'dashboard', path: '/dashboard', wait: 'text=Cash flow' },
  { name: 'dashboard-dark', path: '/dashboard', theme: 'dark', wait: 'text=Cash flow' },
  { name: 'dashboard-mobile', path: '/dashboard', mobile: true, wait: 'text=Cash flow' },
  { name: 'accounts', path: '/accounts', wait: 'text=Rainy-day savings' },
  { name: 'account-detail', path: `/accounts/${firstActive?.id}`, wait: 'text=Recent activity', full: true },
  { name: 'account-open-dialog', path: '/accounts?new=1', wait: 'role=dialog' },
  { name: 'activity', path: '/activity', wait: 'text=Whole Foods' },
  { name: 'activity-filtered', path: '/activity?account=' + firstActive?.id, wait: 'text=Transaction', steps: async (p) => { await p.getByLabel('Category').selectOption('GROCERIES'); await p.waitForTimeout(500) } },
  { name: 'activity-deposit-dialog', path: '/activity?action=deposit', wait: 'role=dialog' },
  { name: 'transfer', path: '/transfer?payee=1', wait: 'text=Review' },
  {
    name: 'transfer-review',
    path: '/transfer',
    wait: 'text=Review',
    steps: async (p) => {
      await p.getByLabel('From', { exact: true }).selectOption({ index: 1 })
      await p.getByLabel('To', { exact: true }).selectOption({ index: 2 })
      await p.getByLabel('Amount').fill('40')
      await p.getByRole('button', { name: 'Review' }).click()
      await p.waitForSelector('text=Confirm transfer')
    },
  },
  { name: 'payees', path: '/payees', wait: 'text=Grace Hopper' },
  { name: 'cards', path: '/cards', wait: 'text=Spend', full: true },
  { name: 'goals', path: '/goals', wait: 'text=Emergency fund', full: true },
  { name: 'settings', path: '/settings', wait: 'text=Appearance' },
  { name: 'design-system', path: '/design', wait: 'text=Colour tokens', full: true },
  { name: 'design-system-dark', path: '/design', theme: 'dark', wait: 'text=Colour tokens', full: true },
]

let failed = 0
for (const shot of shots) {
  const context = await browser.newContext({
    viewport: shot.mobile ? { width: 390, height: 844 } : { width: 1360, height: 860 },
    colorScheme: shot.theme ?? 'light',
    reducedMotion: 'reduce',
  })
  await context.addInitScript((theme) => localStorage.setItem('bank.settings', JSON.stringify({ theme })), shot.theme ?? 'light')
  const page = await context.newPage()
  const problems = []
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`))
  try {
    await page.goto(BASE + shot.path)
    await page.waitForSelector(shot.wait, { timeout: 10000 })
    if (shot.steps) await shot.steps(page)
    await page.waitForTimeout(400)
    await page.screenshot({ path: `${OUT}/${shot.name}.png`, fullPage: Boolean(shot.full) })
    console.log(`ok    ${shot.name}${problems.length ? `  (${problems.length} browser errors)` : ''}`)
    problems.forEach((p) => console.log(`        ${p}`))
    if (problems.length) failed++
  } catch (error) {
    failed++
    console.log(`FAIL  ${shot.name}: ${error.message.split('\n')[0]}`)
    await page.screenshot({ path: `${OUT}/${shot.name}-FAILED.png` }).catch(() => {})
  }
  await context.close()
}
await browser.close()
if (failed) {
  console.log(`\n${failed} screen(s) had problems`)
  process.exit(1)
}
console.log(`\nScreenshots saved to ${OUT}`)
