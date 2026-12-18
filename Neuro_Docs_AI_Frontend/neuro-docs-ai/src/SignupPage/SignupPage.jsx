import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  signUpWithEmail,
  signInWithGoogle,
  getAuthErrorMessage,
} from "../Configuration/authActions";
import { useThemeStore } from "../Configuration/themeStore";
import illustrationLight from "../assets/Signup.png";
import illustrationDark from "../assets/Signup-dark.png";

export default function SignupPage() {
  const navigate = useNavigate();
  const theme = useThemeStore((s) => s.theme);
  const illustration =
    theme === "dark" ? illustrationDark : illustrationLight;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const busy = submitting || googleLoading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const sentEmail = await signUpWithEmail(trimmedEmail, password);
      setPassword("");
      setSuccess(
        `Verification email sent to ${sentEmail}. Please check your inbox (and spam folder) and verify your email before signing in.`,
      );
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setSuccess("");
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      navigate("/chats", { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout illustration={illustration} illustrationPosition="left">
      <AuthLogoHeader />

      <AuthHeader
        label="Welcome to NeuroDocs"
        title="Create your account"
        subtitle="Start your journey in under a minute"
      />

      {success && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-xl border border-[#22c55e]/50 bg-[#14532d] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
        >
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-4 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label
            htmlFor="signup-email"
            className="block text-xs font-bold leading-normal text-text-secondary mb-1.5"
          >
            Email
          </label>
          <AuthInput
            id="signup-email"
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
            htmlFor="signup-password"
            className="block text-xs font-bold leading-normal text-text-secondary mb-1.5"
          >
            Password
          </label>
          <AuthPasswordInput
            id="signup-password"
            name="password"
            autoComplete="new-password"
            required
            minLength={6}
            disabled={busy}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters…"
          />
        </div>

        <div className="pt-1">
          <AuthSubmitButton loading={submitting} disabled={busy}>
            {submitting ? "Creating account…" : "Create account"}
          </AuthSubmitButton>
        </div>
      </form>

      <AuthDivider text="or sign up with" />

      <GoogleButton
        label="Sign up with Google"
        onClick={handleGoogle}
        loading={googleLoading}
        disabled={busy}
      />

      <AuthFooterLink
        text="Already have an account?"
        linkText="Log in"
        to="/login"
      />
    </AuthLayout>
  );
}
