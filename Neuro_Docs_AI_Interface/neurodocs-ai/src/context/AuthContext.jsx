import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase/config";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const isPasswordUser = currentUser.providerData.some(
          (provider) => provider.providerId === "password",
        );

        if (isPasswordUser && !currentUser.emailVerified) {
          try {
            await reload(currentUser);
          } catch {
            // Use the current auth state if reload fails.
          }
        }
      }

      setUser(auth.currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signUp = useCallback(async (email, password, displayName) => {
    const result = await createUserWithEmailAndPassword(auth, email, password);

    if (displayName) {
      await updateProfile(result.user, { displayName: displayName.trim() });
    }

    await sendEmailVerification(result.user);

    return result.user;
  }, []);

  const signIn = useCallback(async (email, password) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    await reload(result.user);

    const isPasswordUser = result.user.providerData.some(
      (provider) => provider.providerId === "password",
    );

    if (isPasswordUser && !result.user.emailVerified) {
      await signOut(auth);

      const error = new Error("Email not verified");
      error.code = "auth/email-not-verified";
      throw error;
    }

    return result.user;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) {
      const error = new Error("No authenticated user");
      error.code = "auth/no-user";
      throw error;
    }

    await sendEmailVerification(auth.currentUser);
  }, []);

  const logOut = useCallback(() => signOut(auth), []);

  const value = useMemo(
    () => ({
      user,
      loading,
      signUp,
      signIn,
      signInWithGoogle,
      resendVerificationEmail,
      logOut,
    }),
    [
      user,
      loading,
      signUp,
      signIn,
      signInWithGoogle,
      resendVerificationEmail,
      logOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
