
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children, allowedRoles }) {

  const { user, loading } = useAuth()

  const location = useLocation()

  // Wait until PHP session verification finishes
  if (loading) {

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1020]">

        <p className="text-purple-400">
          Checking authentication...
        </p>

      </div>
    )

  }

  // Redirect visitors who are not logged in
  if (!user) {

    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )

  }

  // Check user permissions if roles are specified
  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {

    return <Navigate to="/" replace />

  }

  // Allow authorized users
  return children

}

export default ProtectedRoute
