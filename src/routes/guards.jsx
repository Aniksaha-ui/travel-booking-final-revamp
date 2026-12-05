import { Navigate, useLocation } from 'react-router-dom'
import { APP_ROUTES } from '../constants/routes'
import { useAuthContext } from '../contexts/AuthContext'

/** Sends unauthenticated visitors to the login page. */
export function ProtectedRoute({ children }) {
  const {
    auth: { isAuthenticated },
  } = useAuthContext()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to={APP_ROUTES.login} replace state={{ from: location }} />
  }

  return children
}

/** Keeps signed-in users away from guest-only pages such as login. */
export function GuestRoute({ children }) {
  const {
    auth: { isAuthenticated },
  } = useAuthContext()

  if (isAuthenticated) {
    return <Navigate to={APP_ROUTES.dashboard} replace />
  }

  return children
}
