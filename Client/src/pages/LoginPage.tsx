import { Link, useLocation } from 'react-router'
import { login } from '../api'
import { AuthForm } from '../components/AuthForm'

export function LoginPage() {
  const { state } = useLocation()

  return (
    <AuthForm
      eyebrow="Welcome back"
      title="Log in to your account"
      subtitle="Your next adventure is waiting for you."
      submitLabel="Log in"
      pendingLabel="Logging in…"
      passwordAutoComplete="current-password"
      onSubmit={login}
      footer={
        <>
          New to RoamTogether?{' '}
          <Link to="/signup" state={state}>
            Create an account
          </Link>
        </>
      }
    />
  )
}
