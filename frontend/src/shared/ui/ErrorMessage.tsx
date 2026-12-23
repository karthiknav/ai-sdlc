import { Alert } from './Display'

/** Shows a failed request. Server messages come straight from the API's problem response. */
export function ErrorMessage({ error }: { error?: Error | null }) {
  if (!error) return null
  return <Alert tone="error">{error.message}</Alert>
}
