
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedAdminRoute = () => {
  const { admin, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F5EF]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-[#031008]" />
      </div>
    );
  }

  if (!isAuthenticated || !admin?.is_admin) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  return <Outlet />;
};

export default ProtectedAdminRoute;