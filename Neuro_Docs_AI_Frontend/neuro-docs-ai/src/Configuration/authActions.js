import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, googleProvider } from "./FirebaseConfig";

const ERROR_MESSAGES = {
  "auth/email-already-in-use":
    "An account with this email already exists. Try signing in instead.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/weak-password":
    "Password is too weak. Use at least 6 characters.",
  "auth/user-not-found":
    "Incorrect email or password. Please check your credentials and try again.",
  "auth/wrong-password":
    "Incorrect email or password. Please check your credentials and try again.",
  "auth/invalid-credential":
    "Incorrect email or password. Please check your credentials and try again.",
  "auth/too-many-requests":
    "Too many attempts. Please wait a moment and try again.",
  "auth/user-disabled":
    "This account has been disabled. Please contact support.",
  "auth/operation-not-allowed":
    "Email and password sign-in is currently unavailable.",
  "auth/email-not-verified":
    "Please verify your email address before signing in. Check your inbox and spam folder for the verification link.",
  "auth/popup-closed-by-user": "Sign-in popup was closed. Please try again.",
  "auth/popup-blocked":
    "Popup was blocked by your browser. Allow popups and try again.",
  "auth/cancelled-popup-request": "Another sign-in is already in progress.",
  "auth/network-request-failed":
    "Network error. Please check your internet connection and try again.",
  "auth/account-exists-with-different-credential":
    "This email is already registered with a different sign-in method.",
};

export function isVerifiedUser(user) {
  if (!user) return false;
  if (user.emailVerified) return true;
  return Boolean(
    user.providerData?.some((provider) => provider.providerId === "google.com"),
  );
}

export function getAuthErrorMessage(error) {
  const code = error?.code;
  if (code && ERROR_MESSAGES[code]) {
    return ERROR_MESSAGES[code];
  }
  return "Something went wrong. Please try again.";
}

export async function signUpWithEmail(email, password) {
  const trimmedEmail = String(email || "").trim();
  const { user } = await createUserWithEmailAndPassword(
    auth,
    trimmedEmail,
    password,
  );
  await sendEmailVerification(user);
  /* Keep unverified user signed out until they verify their email */
  await signOut(auth);
  return trimmedEmail;
}

export async function signInWithEmail(email, password) {
  const trimmedEmail = String(email || "").trim();
  const { user } = await signInWithEmailAndPassword(
    auth,
    trimmedEmail,
    password,
  );
  await user.reload();

  if (!user.emailVerified) {
    await signOut(auth);
    const err = new Error("Email not verified");
    err.code = "auth/email-not-verified";
    throw err;
  }

  return user;
}

export async function resendVerificationEmail(email, password) {
  const trimmedEmail = String(email || "").trim();
  const { user } = await signInWithEmailAndPassword(
    auth,
    trimmedEmail,
    password,
  );
  await user.reload();

  if (user.emailVerified) {
    return { alreadyVerified: true, user };
  }

  await sendEmailVerification(user);
  await signOut(auth);
  return { alreadyVerified: false, email: trimmedEmail };
}

export async function signInWithGoogle() {
  const { user } = await signInWithPopup(auth, googleProvider);
  return user;
}

export async function logOut() {
  await signOut(auth);
}
