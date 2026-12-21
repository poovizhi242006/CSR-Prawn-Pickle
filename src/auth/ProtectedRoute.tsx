import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { leaveTo } from './context'
import { useAuth } from './useAuth'

/** Pages inside this route need a signed-in customer. Visitors are sent to sign in, then brought back. */
export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-[70svh] items-center justify-center pt-20" role="status" aria-label="Checking your account">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/25 border-t-white" />
      </div>
    )
  }
  if (!user) {
    if (leaveTo.path) return <Navigate to={leaveTo.path} replace />
    return <Navigate to="/sign-in" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}
