import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button } from './Button'
import { Icon } from './Icon'

interface ToastItem {
  id: number
  tone: 'success' | 'error'
  text: string
}

interface ToastApi {
  success: (text: string) => void
  error: (text: string) => void
}

// Without a provider (e.g. in a component test) toasts are silently ignored.
const ToastContext = createContext<ToastApi>({ success: () => {}, error: () => {} })

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), [])
  const push = useCallback(
    (tone: ToastItem['tone'], text: string) => {
      const id = nextId.current++
      setItems((all) => [...all.slice(-3), { id, tone, text }])
      setTimeout(() => dismiss(id), tone === 'error' ? 7000 : 4000)
    },
    [dismiss],
  )

  const api = useMemo<ToastApi>(() => ({ success: (t) => push('success', t), error: (t) => push('error', t) }), [push])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-region" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={`toast ${item.tone}`} role="status">
            <Icon name={item.tone === 'success' ? 'check' : 'alert'} size={18} />
            <span className="toast-text">{item.text}</span>
            <Button variant="ghost" size="sm" onClick={() => dismiss(item.id)} aria-label="Dismiss notification">
              <Icon name="x" size={14} />
            </Button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
