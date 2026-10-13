import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Mail, AlertCircle } from "lucide-react";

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
import illustration from "../assets/Signup.png";

export default function SignupPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Firebase createUserWithEmailAndPassword (email/pass untouched)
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
    <AuthLayout illustration={illustration} illustrationPosition="left">
      <AuthLogoHeader />

      <AuthHeader
        label="Welcome to NeuroDocs"
        title="Create your account"
        subtitle="Start your journey in under a minute"
      />

      {error && (
        <div className="flex items-start gap-2 px-3 py-2 mb-3 rounded-lg bg-error/10 border border-error/30 text-error text-[12px] leading-relaxed">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <AuthInput
          icon={User}
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Full Name"
        />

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

        <AuthSubmitButton>Create Account</AuthSubmitButton>
      </form>

      <AuthDivider text="or sign up with" />

      <GoogleButton
        label="Sign up with Google"
        onClick={handleGoogle}
        loading={googleLoading}
      />

      <p className="mt-2 text-center text-[10px] leading-relaxed text-text-light">
        By creating an account you agree to NeuroDocs AI's{" "}
        <a
          href="#"
          className="text-primary underline underline-offset-2 hover:text-primary-dark"
        >
          Terms of Service
        </a>{" "}
        &amp;{" "}
        <a
          href="#"
          className="text-primary underline underline-offset-2 hover:text-primary-dark"
        >
          Privacy Policy
        </a>
        .
      </p>

      <AuthFooterLink
        text="Already have an account?"
        linkText="Log in"
        to="/login"
      />
    </AuthLayout>
  );
}
