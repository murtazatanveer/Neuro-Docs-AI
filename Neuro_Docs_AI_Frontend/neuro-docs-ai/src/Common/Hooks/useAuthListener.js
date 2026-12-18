import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../Configuration/FirebaseConfig";
import { useAuthStore } from "../../Configuration/authStore";

export default function useAuthListener() {
  const setUser = useAuthStore((s) => s.setUser);
  const setLoading = useAuthStore((s) => s.setLoading);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsub();
  }, [setUser, setLoading]);
}
