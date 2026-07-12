export default function AuthCard({ children, className = "" }) {
  return (
    <div
      className={`w-full max-w-md rounded-2xl border border-light-border bg-light-bg-card p-6 shadow-[0_8px_30px_var(--tw-shadow-color)] shadow-light-shadow transition-all duration-300 sm:p-8 dark:border-dark-border dark:bg-dark-bg-card dark:shadow-dark-shadow md:max-w-lg ${className}`}
    >
      {children}
    </div>
  );
}
