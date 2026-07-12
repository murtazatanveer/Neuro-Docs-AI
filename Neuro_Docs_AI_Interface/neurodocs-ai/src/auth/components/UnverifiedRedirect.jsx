import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";
import { AUTH_MODAL_MESSAGES } from "../utils/emailVerification";

export default function UnverifiedRedirect() {
  const { logOut } = useAuth();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const signOutUnverifiedUser = async () => {
      try {
        await logOut();
      } finally {
        if (isMounted) {
          setIsReady(true);
        }
      }
    };

    signOutUnverifiedUser();

    return () => {
      isMounted = false;
    };
  }, [logOut]);

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light-bg-page dark:bg-dark-bg-page">
        <LoadingSpinner size={32} className="text-primary-accent" />
      </div>
    );
  }

  return (
    <Navigate
      to="/login"
      replace
      state={{ authModal: AUTH_MODAL_MESSAGES.verifyBeforeSignIn }}
    />
  );
}
