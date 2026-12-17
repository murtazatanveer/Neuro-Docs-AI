import { signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "./FirebaseConfig";

const ERROR_MESSAGES = {
  "auth/popup-closed-by-user": "Sign-in popup was closed. Try again.",
  "auth/popup-blocked": "Popup was blocked by your browser.",
  "auth/cancelled-popup-request": "Another sign-in is already in progress.",
  "auth/network-request-failed": "Network error. Check your connection.",
  "auth/account-exists-with-different-credential":
    "This email is registered with a different sign-in method.",
};

export function getAuthErrorMessage(error) {
  return (
    ERROR_MESSAGES[error?.code] || error?.message || "Something went wrong."
  );
}

export async function signInWithGoogle() {
  const { user } = await signInWithPopup(auth, googleProvider);
  return user;
}

export async function logOut() {
  await signOut(auth);
}
