import { Link, useLocation } from 'react-router'
import { signup } from '../api'
import { AuthForm } from '../components/AuthForm'

export function SignupPage() {
  const { state } = useLocation()

  return (
    <AuthForm
      eyebrow="Join the journey"
      title="Create your account"
      subtitle="Start planning memorable trips with your people."
      submitLabel="Sign up"
      pendingLabel="Signing up…"
      passwordAutoComplete="new-password"
      minPasswordLength={8}
      onSubmit={signup}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={state}>
            Log in
          </Link>
        </>
      }
    />
  )
}
