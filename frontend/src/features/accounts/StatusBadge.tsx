import { Badge } from '@/shared/ui'
import type { AccountStatus } from './types'

/** Active accounts show nothing unless `always` is set, so the normal case stays quiet. */
export function AccountStatusBadge({ status, always }: { status: AccountStatus; always?: boolean }) {
  if (status === 'ACTIVE') return always ? <Badge tone="success">Active</Badge> : null
  if (status === 'FROZEN') return <Badge tone="info" icon="snowflake">Frozen</Badge>
  return <Badge tone="neutral" icon="lock">Closed</Badge>
}
