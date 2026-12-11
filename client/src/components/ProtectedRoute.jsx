import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="ref-site app-loading">
        <div aria-hidden="true" className="ref-grid-background" />
        <div aria-label="Loading your account" className="app-loading-indicator" role="status">
          <span className="app-loading-mark" />
          Loading your account…
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}
