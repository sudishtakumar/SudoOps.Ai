import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) return null
  if (!isAuthenticated) {
    // Keep ?query too, so e.g. /academy?view=courses still opens the right tab after signing in
    return <Navigate to={`/auth/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace/>
  }
  return <>{children}</>
}
