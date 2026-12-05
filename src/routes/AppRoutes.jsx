import { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import FullPageLoader from '../components/common/FullPageLoader'
import { APP_ROUTES } from '../constants/routes'
import { useAuthContext } from '../contexts/AuthContext'
import { AppLayout } from '../layout/AppLayout'
import { GuestRoute, ProtectedRoute } from './guards'
import NotFoundPage from './NotFoundPage'
import { LoginPage, PROTECTED_ROUTES } from './routeConfig'

function renderRoute({ path, component: Page, props, loading, redirectTo }) {
  if (redirectTo) {
    return <Route key={path} path={path} element={<Navigate to={redirectTo} replace />} />
  }

  return (
    <Route
      key={path}
      path={path}
      element={
        <Suspense fallback={<FullPageLoader message={loading} />}>
          <Page {...props} />
        </Suspense>
      }
    />
  )
}

export default function AppRoutes() {
  const {
    auth: { isAuthenticated },
  } = useAuthContext()

  return (
    <Routes>
      <Route
        path={APP_ROUTES.login}
        element={
          <GuestRoute>
            <Suspense fallback={<FullPageLoader message="Loading login..." />}>
              <LoginPage />
            </Suspense>
          </GuestRoute>
        }
      />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to={APP_ROUTES.dashboard} replace />} />
        {PROTECTED_ROUTES.map(renderRoute)}
        {isAuthenticated ? <Route path="*" element={<NotFoundPage />} /> : null}
      </Route>
      {isAuthenticated ? null : <Route path="*" element={<Navigate to={APP_ROUTES.login} replace />} />}
    </Routes>
  )
}
