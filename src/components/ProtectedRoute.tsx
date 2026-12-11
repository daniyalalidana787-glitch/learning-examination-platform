import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ role }: { role?: "admin" | "student" }) {
  const { session, profile, loading } = useAuth();
  if (loading) return <div className="page-loader">Loading your learning space…</div>;
  if (!session) return <Navigate to="/login" replace />;
  if (!profile) return <div className="page-loader">Preparing your profile…</div>;
  if (role && profile.role !== role) return <Navigate to={profile.role === "admin" ? "/admin" : "/dashboard"} replace />;
  return <Outlet />;
}
