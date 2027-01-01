import { LogOut } from 'lucide-react'
import { Outlet } from 'react-router'
import { endSession, useSession } from '../session'
import { Brand } from './Brand'
import './AppLayout.css'

export function AppLayout() {
  const email = useSession()?.email ?? ''

  return (
    <>
      <header className="app-header">
        <Brand />
        <div className="account">
          <span className="avatar" aria-hidden>
            {email.charAt(0).toUpperCase()}
          </span>
          <span className="account-email">{email}</span>
          <button type="button" className="icon-button" aria-label="Log out" title="Log out" onClick={endSession}>
            <LogOut size={18} aria-hidden />
          </button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </>
  )
}
