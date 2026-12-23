import { CURRENCIES } from '@/features/accounts'
import { useSettings, type Density, type ThemeChoice } from '@/shared/theme/SettingsProvider'
import { Button, Card, PageHeader, Segmented, SelectField, useToast } from '@/shared/ui'

export function SettingsPage() {
  const { settings, update, reset } = useSettings()
  const toast = useToast()
  return (
    <>
      <PageHeader title="Settings" description="Preferences are saved in this browser only." />
      <div className="stack" style={{ maxWidth: '40rem' }}>
        <Card title="Appearance">
          <div className="stack">
            <div className="stack-sm">
              <span className="label" style={{ fontWeight: 600, fontSize: '0.82rem' }}>Theme</span>
              <Segmented<ThemeChoice>
                label="Theme"
                value={settings.theme}
                options={[{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]}
                onChange={(theme) => update({ theme })}
              />
            </div>
            <div className="stack-sm">
              <span className="label" style={{ fontWeight: 600, fontSize: '0.82rem' }}>Density</span>
              <Segmented<Density>
                label="Density"
                value={settings.density}
                options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]}
                onChange={(density) => update({ density })}
              />
            </div>
          </div>
        </Card>
        <Card title="Overview">
          <SelectField
            label="Default currency"
            hint="Which currency the overview opens with. Automatic picks the one with the most accounts."
            value={settings.defaultCurrency ?? ''}
            onChange={(e) => update({ defaultCurrency: e.target.value || null })}
          >
            <option value="">Automatic</option>
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
        </Card>
        <Card title="Developer links">
          <ul className="stack-sm" style={{ margin: 0, paddingLeft: '1.1rem' }}>
            <li><a href="/swagger-ui.html" target="_blank" rel="noreferrer">API documentation (Swagger UI)</a></li>
            <li><a href="/actuator/health" target="_blank" rel="noreferrer">Backend health</a></li>
            <li><a href="/design">Design system gallery</a></li>
          </ul>
          <p className="muted" style={{ marginTop: '0.75rem', fontSize: '0.85rem' }}>Swagger UI is served by the backend (port 8081 by default).</p>
        </Card>
        <div>
          <Button variant="secondary" onClick={() => { reset(); toast.success('Settings reset') }}>Reset to defaults</Button>
        </div>
      </div>
    </>
  )
}
