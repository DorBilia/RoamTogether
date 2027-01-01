import { LogOut } from 'lucide-react'
import { Outlet } from 'react-router'
import { endSession, useSession } from '../session'
import { Avatar } from './Avatar'
import { Brand } from './Brand'
import './AppLayout.css'

export function AppLayout() {
  const session = useSession()

  return (
    <>
      <header className="app-header">
        <Brand />
        <div className="account">
          {session && (
            <>
              <Avatar userId={session.id} email={session.email} />
              <span className="account-email">{session.email}</span>
            </>
          )}
          <button type="button" className="icon-button" aria-label="Log out" title="Log out" onClick={endSession}>
            <LogOut size={18} aria-hidden />
          </button>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}

export function PageContainer() {
  return (
    <div className="page-container">
      <Outlet />
    </div>
  )
}
