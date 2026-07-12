import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";
import { isEmailVerified } from "../utils/emailVerification";

export default function AuthGate({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light-bg-page dark:bg-dark-bg-page">
        <LoadingSpinner size={32} className="text-primary-accent" />
      </div>
    );
  }

  if (user && isEmailVerified(user)) {
    return <Navigate to="/smart-qa" replace />;
  }

  return children;
}
