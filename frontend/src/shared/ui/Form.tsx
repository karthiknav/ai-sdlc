import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Icon } from './Icon'

interface FieldShellProps {
  label: string
  hint?: string
  error?: string
  className?: string
}

function Shell({ label, hint, error, id, className, children }: FieldShellProps & { id: string; children: ReactNode }) {
  return (
    <div className={`field ${className ?? ''}`.trim()}>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint && !error && (
        <span className="hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      {error && (
        <span className="field-error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  )
}

const describe = (id: string, hint?: string, error?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined

export function TextField({ label, hint, error, className, ...rest }: FieldShellProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error} className={className}>
      <input {...rest} id={id} className="input" aria-invalid={error ? true : undefined} aria-describedby={describe(id, hint, error)} />
    </Shell>
  )
}

/** Number input with a currency symbol prefix. Value stays a string so typing "12." works. */
export function MoneyField({
  label,
  symbol,
  hint,
  error,
  className,
  ...rest
}: FieldShellProps & { symbol?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error} className={className}>
      <div className="input-affix">
        <span className="affix" aria-hidden="true">
          {symbol ?? '$'}
        </span>
        <input
          inputMode="decimal"
          type="number"
          min="0.01"
          step="0.01"
          {...rest}
          id={id}
          className="input"
          aria-invalid={error ? true : undefined}
          aria-describedby={describe(id, hint, error)}
        />
      </div>
    </Shell>
  )
}

export function SelectField({ label, hint, error, className, children, ...rest }: FieldShellProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error} className={className}>
      <select {...rest} id={id} className="select" aria-invalid={error ? true : undefined} aria-describedby={describe(id, hint, error)}>
        {children}
      </select>
    </Shell>
  )
}

export function TextAreaField({ label, hint, error, className, ...rest }: FieldShellProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error} className={className}>
      <textarea {...rest} id={id} className="textarea" aria-invalid={error ? true : undefined} aria-describedby={describe(id, hint, error)} />
    </Shell>
  )
}

export function SearchField({ label, className, ...rest }: { label: string; className?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={`search ${className ?? ''}`.trim()}>
      <Icon name="search" size={16} />
      <input type="search" {...rest} aria-label={label} className="input" />
    </div>
  )
}

/** A small set of mutually exclusive choices, e.g. a period selector. */
export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={String(option.value)} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  )
}
