import type { ComponentProps, ReactNode } from 'react'

interface FieldProps {
  label: string
  name: string
  hint?: string
  error?: string
}

function describedBy({ name, hint, error }: FieldProps) {
  if (error) return `${name}-error`
  return hint && `${name}-hint`
}

export function Field({ label, name, hint, error, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children}
      {error ? (
        <p id={`${name}-error`} className="field-error">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${name}-hint`} className="field-hint">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export function TextField({ label, name, hint, error, ...props }: FieldProps & ComponentProps<'input'>) {
  const field = { label, name, hint, error }
  return (
    <Field {...field}>
      <input {...props} id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={describedBy(field)} />
    </Field>
  )
}

export function SelectField({ label, name, hint, error, ...props }: FieldProps & ComponentProps<'select'>) {
  const field = { label, name, hint, error }
  return (
    <Field {...field}>
      <select {...props} id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={describedBy(field)} />
    </Field>
  )
}

export function TextAreaField({ label, name, hint, error, ...props }: FieldProps & ComponentProps<'textarea'>) {
  const field = { label, name, hint, error }
  return (
    <Field {...field}>
      <textarea {...props} id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={describedBy(field)} />
    </Field>
  )
}
