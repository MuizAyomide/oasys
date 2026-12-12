
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useStudentAuth } from "../../context/StudentAuthContext";

export default function StudentProtectedRoute() {
  const { studentUser, loading } = useStudentAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-indigo-50">
        <p className="text-lg font-bold text-indigo-700">
          Loading your account...
        </p>
      </main>
    );
  }

  if (!studentUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}
