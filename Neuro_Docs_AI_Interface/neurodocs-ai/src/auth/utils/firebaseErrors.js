const FIREBASE_ERROR_MESSAGES = {
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/user-disabled": "This account has been disabled. Please contact support.",
  "auth/user-not-found": "No account found with this email. Please sign up first.",
  "auth/wrong-password": "Incorrect password. Please try again.",
  "auth/invalid-credential": "Invalid email or password. Please try again.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/weak-password": "Password is too weak. Use at least 6 characters.",
  "auth/too-many-requests":
    "Too many attempts. Please wait a moment and try again.",
  "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  "auth/cancelled-popup-request": "Google sign-in was cancelled.",
  "auth/network-request-failed":
    "Network error. Please check your connection and try again.",
  "auth/operation-not-allowed":
    "This sign-in method is not enabled. Please contact support.",
  "auth/email-not-verified":
    "Your email address has not been verified yet. Please verify your email before signing in.",
  "auth/no-user":
    "You must be signed in to resend a verification email. Please create an account first.",
};

export function getFirebaseErrorMessage(error) {
  if (!error?.code) {
    return "Something went wrong. Please try again.";
  }

  return (
    FIREBASE_ERROR_MESSAGES[error.code] ||
    "Authentication failed. Please try again."
  );
}
