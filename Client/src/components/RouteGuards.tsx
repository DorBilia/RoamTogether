import { Navigate, Outlet, useLocation } from 'react-router'
import { useSession } from '../session'

export function RequireSession() {
  const session = useSession()
  const location = useLocation()
  return session ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />
}

export function RequireGuest() {
  const session = useSession()
  const location = useLocation()
  return session ? <Navigate to={location.state?.from ?? '/'} replace /> : <Outlet />
}
