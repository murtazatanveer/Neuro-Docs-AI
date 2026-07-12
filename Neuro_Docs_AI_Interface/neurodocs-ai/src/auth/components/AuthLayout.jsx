export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-light-bg-page text-light-text-primary transition-colors duration-300 dark:bg-dark-bg-page dark:text-dark-text-primary">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
        {children}
      </div>
    </div>
  );
}
