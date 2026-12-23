import { ErrorBoundary } from '@/shared/ui'
import { features } from './registry'
import type { SlotContribution, SlotName, SlotProps } from './types'

/**
 * Renders everything that features contributed to `name`, in order. A host screen does not know which
 * features exist; a crash in one contribution is contained and does not break the host.
 */
export function Slot<N extends SlotName>({ name, props }: { name: N; props: SlotProps[N] }) {
  const contributions = features
    .flatMap((feature) => (feature.slots?.[name] ?? []) as SlotContribution<N>[])
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100))

  return (
    <>
      {contributions.map(({ id, component: Component }) => (
        <ErrorBoundary key={id} label={id}>
          <Component {...props} />
        </ErrorBoundary>
      ))}
    </>
  )
}
