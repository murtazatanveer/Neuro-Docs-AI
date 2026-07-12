import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import FormButton from "./FormButton";
import AuthModal from "./AuthModal";
import useCooldown from "../hooks/useCooldown";
import { AUTH_MODAL_MESSAGES } from "../utils/emailVerification";
import { getFirebaseErrorMessage } from "../utils/firebaseErrors";

export default function ResendVerificationButton({ disabled = false }) {
  const { resendVerificationEmail } = useAuth();
  const { cooldown, isActive, startCooldown } = useCooldown(60);

  const [isResending, setIsResending] = useState(false);
  const [modal, setModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    variant: "success",
  });

  const handleResend = async () => {
    setIsResending(true);

    try {
      await resendVerificationEmail();
      startCooldown();
      setModal({
        isOpen: true,
        ...AUTH_MODAL_MESSAGES.verificationResent,
      });
    } catch (error) {
      setModal({
        isOpen: true,
        title: "Unable to Resend Email",
        message: getFirebaseErrorMessage(error),
        variant: "warning",
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <>
      <div className="space-y-2">
        <FormButton
          type="button"
          variant="secondary"
          onClick={handleResend}
          loading={isResending}
          disabled={disabled || isActive || isResending}
        >
          {isActive
            ? `Resend available in ${cooldown}s`
            : "Resend Verification Email"}
        </FormButton>

        {isActive && (
          <p className="text-center text-xs text-light-text-tertiary dark:text-dark-text-tertiary">
            Please wait {cooldown} second{cooldown === 1 ? "" : "s"} before
            requesting another verification email.
          </p>
        )}
      </div>

      <AuthModal
        isOpen={modal.isOpen}
        onClose={() => setModal((current) => ({ ...current, isOpen: false }))}
        title={modal.title}
        message={modal.message}
        variant={modal.variant}
      />
    </>
  );
}
