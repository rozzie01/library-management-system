import { Navigate, useLocation } from 'react-router-dom'

export default function ProtectedRoute({ children }) {
  const location = useLocation()
  const token = localStorage.getItem('token')

  if (!token) {
    // remember where the user wanted to go, so login can send them back
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}