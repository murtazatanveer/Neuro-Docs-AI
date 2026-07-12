import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

export default function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  placeholder = "Enter your password",
  error,
  autoComplete = "current-password",
  disabled = false,
}) {
  const fieldName = name || id;
  const [showPassword, setShowPassword] = useState(false);
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-light-text-primary dark:text-dark-text-primary"
      >
        {label}
      </label>

      <div className="relative">
        <Lock
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-light-text-tertiary dark:text-dark-text-tertiary"
        />

        <input
          id={id}
          name={fieldName}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`h-11 w-full rounded-xl border bg-light-bg-input py-2 pl-10 pr-12 text-sm text-light-text-primary transition-all duration-200 placeholder:text-light-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-dark-bg-input dark:text-dark-text-primary dark:placeholder:text-dark-text-tertiary dark:focus-visible:ring-primary-accent/40 ${
            error
              ? "border-status-error focus-visible:ring-status-error/30"
              : "border-light-border hover:border-light-border-strong dark:border-dark-border dark:hover:border-dark-border-strong"
          }`}
        />

        <button
          type="button"
          onClick={() => setShowPassword((current) => !current)}
          disabled={disabled}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-light-text-tertiary transition-colors duration-200 hover:bg-light-hover hover:text-light-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 disabled:opacity-60 dark:text-dark-text-tertiary dark:hover:bg-dark-hover dark:hover:text-dark-text-secondary"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {error && (
        <p id={errorId} className="text-sm text-status-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
