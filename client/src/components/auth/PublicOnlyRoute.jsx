import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth.js'
import AuthLoading from './AuthLoading.jsx'

function PublicOnlyRoute() {
  const { isAuthenticated, isRestoring } = useAuth()
  const location = useLocation()
  if (isRestoring) return <AuthLoading />
  if (isAuthenticated) return <Navigate to={location.state?.from?.pathname || '/dashboard'} replace />
  return <Outlet />
}

export default PublicOnlyRoute
