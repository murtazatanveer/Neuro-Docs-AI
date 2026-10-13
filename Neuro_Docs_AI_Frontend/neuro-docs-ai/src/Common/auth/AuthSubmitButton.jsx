export default function AuthSubmitButton({ children, ...props }) {
  return (
    <button
      type="submit"
      {...props}
      className="w-full py-2.5 rounded-lg bg-primary hover:bg-primary-dark text-white text-sm font-semibold tracking-wide transition-colors"
    >
      {children}
    </button>
  );
}
