import { Component, type ReactNode } from 'react'
import { Alert } from './Display'

/** Keeps one broken widget from taking the whole page down. */
export class ErrorBoundary extends Component<{ children: ReactNode; label?: string }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    console.error(`${this.props.label ?? 'Component'} crashed:`, error)
  }

  render() {
    if (this.state.failed) return <Alert tone="error">{this.props.label ?? 'This section'} could not be displayed.</Alert>
    return this.props.children
  }
}
