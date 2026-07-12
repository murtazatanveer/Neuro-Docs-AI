import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthHeader from "../components/AuthHeader";
import AuthNavLink from "../components/AuthNavLink";
import AuthCard from "../components/AuthCard";
import AuthModal from "../components/AuthModal";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import FormButton from "../components/FormButton";
import GoogleButton from "../components/GoogleButton";
import Divider from "../components/Divider";
import FormError from "../components/FormError";
import { getFirebaseErrorMessage } from "../utils/firebaseErrors";
import { AUTH_MODAL_MESSAGES } from "../utils/emailVerification";
import {
  hasValidationErrors,
  validateLoginForm,
} from "../utils/validation";

const initialFormState = {
  email: "",
  password: "",
};

const initialFieldErrors = {
  email: "",
  password: "",
};

const closedModalState = {
  isOpen: false,
  title: "",
  message: "",
  variant: "warning",
};

export default function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, signInWithGoogle } = useAuth();

  const [formData, setFormData] = useState(initialFormState);
  const [fieldErrors, setFieldErrors] = useState(initialFieldErrors);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [modal, setModal] = useState(closedModalState);

  const isLoading = isSubmitting || isGoogleLoading;

  useEffect(() => {
    if (!location.state?.authModal) {
      return;
    }

    setModal({
      isOpen: true,
      ...location.state.authModal,
    });

    navigate(location.pathname, { replace: true, state: {} });
  }, [location.pathname, location.state, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setFormError("");
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    const validationErrors = validateLoginForm(formData);

    setFieldErrors((current) => ({
      ...current,
      [name]: validationErrors[name],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateLoginForm(formData);
    setFieldErrors(validationErrors);

    if (hasValidationErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    setFormError("");

    try {
      await signIn(formData.email.trim(), formData.password);
      navigate("/smart-qa");
    } catch (error) {
      if (error.code === "auth/email-not-verified") {
        setModal({
          isOpen: true,
          ...AUTH_MODAL_MESSAGES.emailNotVerified,
        });
        return;
      }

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
        <AuthHeader />

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {formError && <FormError message={formError} id="login-form-error" />}

          <InputField
            id="login-email"
            name="email"
            label="Email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={isLoading}
            error={fieldErrors.email}
            icon={Mail}
          />

          <PasswordField
            id="login-password"
            name="password"
            label="Password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Enter your password"
            autoComplete="current-password"
            disabled={isLoading}
            error={fieldErrors.password}
          />

          <FormButton type="submit" loading={isSubmitting} disabled={isLoading}>
            Login
          </FormButton>

          <Divider />

          <GoogleButton
            onClick={handleGoogleSignIn}
            loading={isGoogleLoading}
            disabled={isLoading}
          />
        </form>

        <AuthNavLink
          prompt="Don't have an account?"
          linkText="Sign Up"
          to="/signup"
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
