import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function ProtectedRoute() {
  const {
    session,
    profile,
    loading,
    profileLoading,
  } = useAuth();

  // Wait until authentication and profile verification finish.
  if (loading || (session && profileLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-sm text-slate-600">
          Loading LOWER KATIPUNAN - PEIMS...
        </p>
      </div>
    );
  }

  // Redirect users without a session.
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  // Redirect users without a valid Administrator profile.
  if (!profile || !profile.is_active || profile.role !== "Administrator") {
    return <Navigate to="/login" replace />;
  }

  // Allow access to protected pages.
  return <Outlet />;
}
