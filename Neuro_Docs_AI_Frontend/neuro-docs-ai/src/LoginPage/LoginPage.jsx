import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, AlertCircle } from "lucide-react";

import AuthLayout from "../Common/auth/AuthLayout";
import AuthLogoHeader from "../Common/auth/AuthLogoHeader";
import AuthHeader from "../Common/auth/AuthHeader";
import AuthInput from "../Common/auth/AuthInput";
import AuthPasswordInput from "../Common/auth/AuthPasswordInput";
import AuthSubmitButton from "../Common/auth/AuthSubmitButton";
import AuthDivider from "../Common/auth/AuthDivider";
import GoogleButton from "../Common/auth/GoogleButton";
import AuthFooterLink from "../Common/auth/AuthFooterLink";

import { signInWithGoogle, getAuthErrorMessage } from "../Config/authActions";
import illustration from "../assets/Login.png";

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Firebase signInWithEmailAndPassword (email/pass untouched)
    navigate("/dashboard");
  };

  const handleGoogle = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      navigate("/dashboard", { replace: true });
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

      {error && (
        <div className="flex items-start gap-2 px-3 py-2 mb-3 rounded-lg bg-error/10 border border-error/30 text-error text-[12px] leading-relaxed">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <AuthInput
          icon={Mail}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Work Email"
        />

        <AuthPasswordInput
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
        />

        <div className="flex items-center justify-between pt-0.5">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-border-default accent-[#0B6E4F]"
            />
            <span className="text-[12px] text-text-secondary">Remember me</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-[12px] font-medium text-primary hover:text-primary-dark hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <AuthSubmitButton>Sign In</AuthSubmitButton>
      </form>

      <AuthDivider text="or continue with" />

      <GoogleButton
        label="Sign in with Google"
        onClick={handleGoogle}
        loading={googleLoading}
      />

      <AuthFooterLink
        text="Don't have an account?"
        linkText="Sign up"
        to="/signup"
      />
    </AuthLayout>
  );
}
