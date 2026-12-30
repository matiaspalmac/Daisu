import { useId } from 'react'

interface FieldProps extends React.ComponentProps<'input'> {
  label: string
  /** A Phosphor icon */
  icon?: React.ElementType
  hint?: string
  error?: string
}

/** A text box with its label, its help and its error, tied together for screen readers. */
export default function Field({ label, icon: Icon, hint, error, className = '', ...input }: FieldProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        {Icon && <Icon size={18} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text3)] pointer-events-none" />}
        <input id={id} aria-invalid={!!error || undefined} aria-describedby={error || hint ? `${id}-help` : undefined}
          className={`input ${Icon ? 'pl-10' : ''} ${className}`} {...input} />
      </div>
      {(error || hint) && <p id={`${id}-help`} role={error ? 'alert' : undefined} className={`mt-1.5 text-xs ${error ? 'font-semibold text-[var(--danger)]' : 'text-[var(--text2)]'}`}>{error ?? hint}</p>}
    </div>
  )
}
