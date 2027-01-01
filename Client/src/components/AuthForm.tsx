import { ArrowRight } from 'lucide-react'
import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ApiError } from '../api'
import { Brand } from './Brand'
import { TextField } from './Field'
import './AuthForm.css'

interface AuthFormProps {
  eyebrow: string
  title: string
  subtitle: string
  submitLabel: string
  pendingLabel: string
  passwordAutoComplete: 'current-password' | 'new-password'
  minPasswordLength?: number
  footer: ReactNode
  onSubmit: (email: string, password: string) => Promise<void>
}

type Errors = { form?: string; email?: string; password?: string }

export function AuthForm({
  eyebrow,
  title,
  subtitle,
  submitLabel,
  pendingLabel,
  passwordAutoComplete,
  minPasswordLength = 1,
  footer,
  onSubmit,
}: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  function showErrors(next: Errors) {
    setErrors(next)
    if (next.email) emailRef.current?.focus()
    else if (next.password) passwordRef.current?.focus()
  }

  function validate(): Errors {
    const found: Errors = {}
    if (!email.trim()) found.email = 'Enter your email'
    else if (!emailRef.current?.validity.valid) found.email = 'Enter a valid email, like name@example.com'

    if (!password) found.password = 'Enter your password'
    else if (password.length < minPasswordLength) {
      found.password = `Use at least ${minPasswordLength} characters`
    }
    return found
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found = validate()
    showErrors(found)
    if (found.email || found.password) return

    setPending(true)
    try {
      await onSubmit(email.trim(), password)
    } catch (err) {
      if (!(err instanceof ApiError)) throw err
      const { email, password } = err.fieldErrors
      showErrors(email || password ? { email, password } : { form: err.message })
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="auth-page">
      <Brand />
      <main className="auth-panel">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>

        <form onSubmit={handleSubmit} noValidate>
          <TextField
            ref={emailRef}
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={50}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          <TextField
            ref={passwordRef}
            label="Password"
            name="password"
            type="password"
            autoComplete={passwordAutoComplete}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />

          {errors.form && (
            <p className="form-error" role="alert">
              {errors.form}
            </p>
          )}

          <button type="submit" className="button-primary" disabled={pending}>
            {pending ? pendingLabel : submitLabel}
            {!pending && <ArrowRight size={18} aria-hidden />}
          </button>
        </form>

        <p className="auth-footer">{footer}</p>
      </main>
    </div>
  )
}
