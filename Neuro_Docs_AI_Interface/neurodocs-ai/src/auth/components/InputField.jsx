export default function InputField({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  autoComplete,
  disabled = false,
  icon: Icon,
}) {
  const fieldName = name || id;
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
        {Icon && (
          <Icon
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-light-text-tertiary dark:text-dark-text-tertiary"
          />
        )}

        <input
          id={id}
          name={fieldName}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`h-11 w-full rounded-xl border bg-light-bg-input px-3.5 text-sm text-light-text-primary transition-all duration-200 placeholder:text-light-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-dark-bg-input dark:text-dark-text-primary dark:placeholder:text-dark-text-tertiary dark:focus-visible:ring-primary-accent/40 ${
            Icon ? "pl-10" : ""
          } ${
            error
              ? "border-status-error focus-visible:ring-status-error/30"
              : "border-light-border hover:border-light-border-strong dark:border-dark-border dark:hover:border-dark-border-strong"
          }`}
        />
      </div>

      {error && (
        <p id={errorId} className="text-sm text-status-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
