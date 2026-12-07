import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ role }) {
  const { user } = useAuth()
  const location = useLocation()

  // Not logged in: send to the login page
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />

  // Logged in, but the wrong kind of account: send home
  if (role && user.role !== role) return <Navigate to="/" replace />

  return <Outlet />
}