import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthHeader from "../components/AuthHeader";
import AuthNavLink from "../components/AuthNavLink";
import AuthCard from "../components/AuthCard";
import AuthModal from "../components/AuthModal";
import ResendVerificationButton from "../components/ResendVerificationButton";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import FormButton from "../components/FormButton";
import GoogleButton from "../components/GoogleButton";
import Divider from "../components/Divider";
import FormError from "../components/FormError";
import { getFirebaseErrorMessage } from "../utils/firebaseErrors";
import {
  AUTH_MODAL_MESSAGES,
  isEmailVerified,
} from "../utils/emailVerification";
import {
  hasValidationErrors,
  validateSignUpForm,
} from "../utils/validation";

const initialFormState = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const initialFieldErrors = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const closedModalState = {
  isOpen: false,
  title: "",
  message: "",
  variant: "success",
};

export default function SignUpForm() {
  const navigate = useNavigate();
  const { user, signUp, signInWithGoogle } = useAuth();

  const [formData, setFormData] = useState(initialFormState);
  const [fieldErrors, setFieldErrors] = useState(initialFieldErrors);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const [modal, setModal] = useState(closedModalState);

  const isLoading = isSubmitting || isGoogleLoading;
  const showResendVerification =
    registrationComplete || (user && !isEmailVerified(user));

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setFormError("");
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    const validationErrors = validateSignUpForm(formData);

    setFieldErrors((current) => ({
      ...current,
      [name]: validationErrors[name],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateSignUpForm(formData);
    setFieldErrors(validationErrors);

    if (hasValidationErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    setFormError("");

    try {
      await signUp(
        formData.email.trim(),
        formData.password,
        formData.fullName.trim(),
      );
      setRegistrationComplete(true);
      setModal({
        isOpen: true,
        ...AUTH_MODAL_MESSAGES.verificationSent,
      });
    } catch (error) {
      setFormError(getFirebaseErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setFormError("");

    try {
      await signInWithGoogle();
      navigate("/smart-qa");
    } catch (error) {
      setFormError(getFirebaseErrorMessage(error));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <>
      <AuthCard>
        <AuthHeader eyebrow="Get Started" title="Create your account" />

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {formError && <FormError message={formError} id="signup-form-error" />}

          <InputField
            id="signup-fullName"
            name="fullName"
            label="Full Name"
            type="text"
            value={formData.fullName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="John Doe"
            autoComplete="name"
            disabled={isLoading || registrationComplete}
            error={fieldErrors.fullName}
            icon={UserRound}
          />

          <InputField
            id="signup-email"
            name="email"
            label="Email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={isLoading || registrationComplete}
            error={fieldErrors.email}
            icon={Mail}
          />

          <PasswordField
            id="signup-password"
            name="password"
            label="Password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Create a password"
            autoComplete="new-password"
            disabled={isLoading || registrationComplete}
            error={fieldErrors.password}
          />

          <PasswordField
            id="signup-confirmPassword"
            name="confirmPassword"
            label="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Confirm your password"
            autoComplete="new-password"
            disabled={isLoading || registrationComplete}
            error={fieldErrors.confirmPassword}
          />

          {!registrationComplete && (
            <FormButton type="submit" loading={isSubmitting} disabled={isLoading}>
              Create Account
            </FormButton>
          )}

          {showResendVerification && (
            <ResendVerificationButton disabled={isLoading} />
          )}

          <Divider />

          <GoogleButton
            onClick={handleGoogleSignIn}
            loading={isGoogleLoading}
            disabled={isLoading}
          />
        </form>

        <AuthNavLink
          prompt="Already have an account?"
          linkText="Login"
          to="/login"
        />
      </AuthCard>

      <AuthModal
        isOpen={modal.isOpen}
        onClose={() => setModal(closedModalState)}
        title={modal.title}
        message={modal.message}
        variant={modal.variant}
      />
    </>
  );
}
