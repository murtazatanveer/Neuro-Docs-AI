import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "../auth/components/LoadingSpinner";
import UnverifiedRedirect from "../auth/components/UnverifiedRedirect";
import { isEmailVerified } from "../auth/utils/emailVerification";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light-bg-page dark:bg-dark-bg-page">
        <LoadingSpinner size={32} className="text-primary-accent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isEmailVerified(user)) {
    return <UnverifiedRedirect />;
  }

  return children;
}
