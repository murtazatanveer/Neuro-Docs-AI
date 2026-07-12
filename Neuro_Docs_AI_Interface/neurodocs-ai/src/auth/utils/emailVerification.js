export function isEmailVerified(user) {
  if (!user) {
    return false;
  }

  const isGoogleUser = user.providerData.some(
    (provider) => provider.providerId === "google.com",
  );

  return isGoogleUser || user.emailVerified;
}

export const AUTH_MODAL_MESSAGES = {
  verificationSent: {
    title: "Verification Email Sent",
    message:
      "A verification email has been sent to your registered email address. Please check your inbox and verify your email before signing in.",
    variant: "success",
  },
  verificationResent: {
    title: "Verification Email Resent",
    message:
      "We've resent the verification email to your registered email address. Please check your inbox.",
    variant: "success",
  },
  emailNotVerified: {
    title: "Email Not Verified",
    message:
      "Your email address has not been verified yet. Please verify your email before signing in.",
    variant: "warning",
  },
  verifyBeforeSignIn: {
    title: "Verify Your Email",
    message:
      "Please verify your email before signing in. Check your inbox for the verification link, or resend it from the Sign Up page.",
    variant: "warning",
  },
};
