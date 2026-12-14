import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import Spinner from "./Spinner"

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <Spinner full />
  if (!user)
    return (
      <Navigate
        to="/login"
        state={{ from: loc.pathname + loc.search }}
        replace
      />
    )
  return children
}
