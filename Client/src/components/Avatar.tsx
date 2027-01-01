import './Avatar.css'

const COLOR_COUNT = 5

export function Avatar({ userId, email }: { userId: number; email: string }) {
  return (
    <span className={`avatar avatar-${userId % COLOR_COUNT}`} title={email} aria-hidden>
      {email.charAt(0).toUpperCase()}
    </span>
  )
}
