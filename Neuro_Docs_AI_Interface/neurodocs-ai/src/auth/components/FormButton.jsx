import LoadingSpinner from "./LoadingSpinner";

const variants = {
  primary:
    "bg-primary-accent text-primary-dark hover:bg-primary-accent-hover focus-visible:ring-primary-accent/40 disabled:hover:bg-primary-accent",
  secondary:
    "border border-light-border bg-light-bg-card text-light-text-primary hover:bg-light-hover focus-visible:ring-primary-accent/30 dark:border-dark-border dark:bg-dark-bg-card dark:text-dark-text-primary dark:hover:bg-dark-hover",
};

export default function FormButton({
  children,
  type = "button",
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-light-bg-page disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-dark-bg-page ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <LoadingSpinner size={16} />
          <span>Please wait...</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
