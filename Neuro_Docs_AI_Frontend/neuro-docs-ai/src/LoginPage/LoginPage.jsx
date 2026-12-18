import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";

import AuthLayout from "../Common/Components/auth/AuthLayout";
import AuthLogoHeader from "../Common/Components/auth/AuthLogoHeader";
import AuthHeader from "../Common/Components/auth/AuthHeader";
import AuthInput from "../Common/Components/auth/AuthInput";
import AuthPasswordInput from "../Common/Components/auth/AuthPasswordInput";
import AuthSubmitButton from "../Common/Components/auth/AuthSubmitButton";
import AuthDivider from "../Common/Components/auth/AuthDivider";
import GoogleButton from "../Common/Components/auth/GoogleButton";
import AuthFooterLink from "../Common/Components/auth/AuthFooterLink";

import {
  signInWithEmail,
  resendVerificationEmail,
  signInWithGoogle,
  getAuthErrorMessage,
} from "../Configuration/authActions";
import { getSafeInternalRedirect } from "../Common/Utils/navigation";
import { useThemeStore } from "../Configuration/themeStore";
import illustrationLight from "../assets/Login.png";
import illustrationDark from "../assets/Login-dark.png";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = getSafeInternalRedirect(location.state?.from, "/chats");
  const theme = useThemeStore((s) => s.theme);
  const illustration =
    theme === "dark" ? illustrationDark : illustrationLight;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const busy = submitting || resending || googleLoading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setNeedsVerification(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmail(trimmedEmail, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err?.code === "auth/email-not-verified") {
        setNeedsVerification(true);
      }
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (busy || !email.trim() || !password) return;
    setError("");
    setNotice("");
    setResending(true);

    try {
      const result = await resendVerificationEmail(email.trim(), password);
      if (result.alreadyVerified) {
        navigate(redirectTo, { replace: true });
        return;
      }
      setNeedsVerification(false);
      setNotice(
        `Verification email resent to ${result.email}. Check your inbox and spam folder, then sign in.`,
      );
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setNotice("");
    setNeedsVerification(false);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout illustration={illustration} illustrationPosition="right">
      <AuthLogoHeader />

      <AuthHeader
        label="Welcome back"
        title="Sign in to your account"
        subtitle="Enter your credentials to continue"
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-xl border border-[#22c55e]/50 bg-[#14532d] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-4 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
        >
          <p>{error}</p>
          {needsVerification && (
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={busy}
              className="mt-2 inline-block underline underline-offset-2 text-xs font-bold text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {resending ? "Sending…" : "Resend verification email"}
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-bold leading-normal text-text-secondary mb-1.5"
          >
            Email
          </label>
          <AuthInput
            id="login-email"
            name="email"
            icon={Mail}
            type="email"
            autoComplete="email"
            spellCheck={false}
            required
            disabled={busy}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com…"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-bold leading-normal text-text-secondary mb-1.5"
          >
            Password
          </label>
          <AuthPasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            required
            minLength={6}
            disabled={busy}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password…"
          />
        </div>

        <div className="pt-1">
          <AuthSubmitButton loading={submitting} disabled={busy}>
            {submitting ? "Signing in…" : "Sign in"}
          </AuthSubmitButton>
        </div>
      </form>

      <AuthDivider text="or continue with" />

      <GoogleButton
        label="Sign in with Google"
        onClick={handleGoogle}
        loading={googleLoading}
        disabled={busy}
      />

      <AuthFooterLink
        text="Don't have an account?"
        linkText="Sign up"
        to="/signup"
      />
    </AuthLayout>
  );
}
