import { Navigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import Spinner from "./Spinner"

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner full />
  if (!user || user.role !== "admin")
    return <Navigate to="/admin/login" replace />
  return children
}
