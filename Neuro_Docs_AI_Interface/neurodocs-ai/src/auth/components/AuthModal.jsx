import { useEffect } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import FormButton from "./FormButton";

const variantStyles = {
  success: {
    icon: CheckCircle2,
    iconClass: "text-status-success bg-status-success/10",
    accentClass: "text-status-success",
  },
  warning: {
    icon: AlertCircle,
    iconClass: "text-primary-accent bg-primary-accent/15",
    accentClass: "text-primary-accent",
  },
};

export default function AuthModal({
  isOpen,
  onClose,
  title,
  message,
  variant = "success",
}) {
  const { icon: Icon, iconClass, accentClass } =
    variantStyles[variant] || variantStyles.success;

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      aria-describedby="auth-modal-message"
    >
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md rounded-2xl border border-light-border bg-light-bg-card p-6 shadow-[0_8px_30px_var(--tw-shadow-color)] shadow-light-shadow transition-all duration-300 sm:p-8 dark:border-dark-border dark:bg-dark-bg-card dark:shadow-dark-shadow">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1 text-light-text-tertiary transition-colors hover:bg-light-hover hover:text-light-text-primary dark:text-dark-text-tertiary dark:hover:bg-dark-hover dark:hover:text-dark-text-primary"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${iconClass}`}
          >
            <Icon size={28} aria-hidden="true" />
          </div>

          <h2
            id="auth-modal-title"
            className={`text-xl font-bold tracking-tight ${accentClass}`}
          >
            {title}
          </h2>

          <p
            id="auth-modal-message"
            className="mt-3 text-sm leading-relaxed text-light-text-secondary dark:text-dark-text-secondary"
          >
            {message}
          </p>

          <div className="mt-6 w-full">
            <FormButton type="button" onClick={onClose}>
              Got it
            </FormButton>
          </div>
        </div>
      </div>
    </div>
  );
}
